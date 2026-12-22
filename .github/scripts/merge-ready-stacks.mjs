const pageSize = 100;

const exitCodes = { success: 0, failure: 1 };

const openPullRequestsQuery = `
query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    pullRequests(states: OPEN, first: ${pageSize}) {
      pageInfo { hasNextPage }
      nodes {
        number
        isDraft
        isCrossRepository
        mergeable
        mergeStateStatus
        baseRefName
        headRefName
        headRefOid
        reviewDecision
        statusCheckRollup { state }
        reviewThreads(first: ${pageSize}) {
          pageInfo { hasNextPage }
          nodes { isResolved }
        }
      }
    }
  }
}`;

// gh stack merge pins no heads and the recheck cannot see what changes while
// a stack merges, so these default-branch protection settings are what
// refuse a head pushed or a review thread opened in that window.
const protectionRequirements = [
  {
    name: "a required approval",
    isMet: (protection) =>
      (protection.required_pull_request_reviews
        ?.required_approving_review_count ?? 0) > 0,
  },
  {
    name: "stale approval dismissal",
    isMet: (protection) =>
      protection.required_pull_request_reviews?.dismiss_stale_reviews === true,
  },
  {
    name: "required status checks",
    isMet: (protection) =>
      (protection.required_status_checks?.checks?.length ?? 0) > 0,
  },
  {
    name: "required conversation resolution",
    isMet: (protection) =>
      protection.required_conversation_resolution?.enabled === true,
  },
];

// BLOCKED covers merge requirements the other checks do not name, which
// GitHub would otherwise reject at merge time.
const mergeStateBlockers = {
  BEHIND: "behind its base: rebase the stack",
  BLOCKED: "blocked by a merge requirement",
};

// Each check returns a blocker description, or undefined when it passes.
const blockerChecks = [
  ({ isDraft }) => blockerIf(isDraft, "draft"),
  ({ mergeable }) =>
    blockerIf(mergeable !== "MERGEABLE", `mergeable ${mergeable}`),
  ({ mergeStateStatus }) => mergeStateBlockers[mergeStateStatus],
  ({ reviewDecision }) =>
    blockerIf(
      reviewDecision !== "APPROVED",
      `review ${reviewDecision ?? "none"}`,
    ),
  ({ statusCheckRollup }) => checksBlockerOf(statusCheckRollup?.state),
  ({ reviewThreads }) => unresolvedBlockerOf(reviewThreads.nodes),
  ({ reviewThreads }) =>
    blockerIf(
      reviewThreads.pageInfo.hasNextPage,
      `over ${pageSize} review threads`,
    ),
];

// Squash-merges every open stack (or lone pull request) of the workflow's
// repository whose pull requests are all ready, and returns the exit code.
// `variables` are the environment variables; `gh(command, fields)` runs a
// GitHub CLI command, passing each field as `-f name=value`, and returns its
// output; `output` reports progress and failures.
export function runMergeStack({ variables, gh, output }) {
  const repository = variables.GITHUB_REPOSITORY;

  if (!repository) {
    output.error("GITHUB_REPOSITORY is not set; expected owner/name.");

    return exitCodes.failure;
  }

  return mergeReadyStacks({ repository, gh, output });
}

function mergeReadyStacks({ repository, gh, output }) {
  const settings = repositorySettingsOf({ repository, gh });
  const mergeRun = { repository, gh, ...settings };
  const refusal = protectionRefusalOf(mergeRun);

  if (refusal !== undefined) {
    output.error(refusal);

    return exitCodes.failure;
  }

  const open = openPullRequests(mergeRun);

  if (open.isTruncated) {
    output.error(`Over ${pageSize} open pull requests; merge by hand.`);

    return exitCodes.failure;
  }

  return reportOutcomes(output, outcomesOf(mergeRun, open.pullRequests));
}

// Undefined when the default branch has every protection setting a merge
// relies on.
function protectionRefusalOf(mergeRun) {
  const protection = branchProtectionOf(mergeRun);
  const isMissing = (requirement) =>
    protection === undefined || !requirement.isMet(protection);
  const missing = protectionRequirements.filter(isMissing);

  return missing.length === 0
    ? undefined
    : `${mergeRun.defaultBranch} protection lacks ${missing.map(({ name }) => name).join(", ")}, which refuse changes made while a stack merges; merge by hand.`;
}

// Undefined when the branch is not protected at all.
function branchProtectionOf({ repository, gh, defaultBranch }) {
  try {
    return JSON.parse(
      gh(
        `api repos/${repository}/branches/${encodeURIComponent(defaultBranch)}/protection`,
      ),
    );
  } catch (error) {
    if (error.message.includes("HTTP 404")) {
      return undefined;
    }

    throw error;
  }
}

function outcomesOf(mergeRun, pullRequests) {
  const isBottomCandidate = (pullRequest) =>
    !pullRequest.isCrossRepository &&
    pullRequest.baseRefName === mergeRun.defaultBranch;
  const toOutcome = (bottom) => mergeStackFrom(mergeRun, bottom, pullRequests);

  return pullRequests.filter(isBottomCandidate).map(toOutcome);
}

function mergeStackFrom(mergeRun, bottom, pullRequests) {
  const chain = stackFrom(bottom, pullRequests);
  const holdReason = chain.isTangled
    ? `${chain.tangle}, merge it by hand`
    : holdReasonOf(mergeRun, chain.stack);

  return holdReason === undefined
    ? mergeStack(mergeRun, chain.stack)
    : { status: "held", bottom, holdReason };
}

// Hold reasons are undefined when nothing holds the stack.
function holdReasonOf(mergeRun, stack) {
  return (
    strandingReasonOf(mergeRun, stack) ??
    blockedReasonOf(stack) ??
    recheckHoldReasonOf(mergeRun, stack)
  );
}

// Rereads the repository settings and every pull request right before
// merging and repeats the whole check, so anything that changed since the
// first read holds the stack until the next run.
function recheckHoldReasonOf(mergeRun, stack) {
  const recheck = recheckedStackOf(mergeRun, stack);
  const reason = recheck.change ?? blockedReasonOf(recheck.stack);

  return reason === undefined ? undefined : `${reason}, next run`;
}

// Returns the reread stack, or the change that keeps it from merging now.
function recheckedStackOf(mergeRun, stack) {
  const change = settingsChangeOf(mergeRun, stack);

  return change === undefined ? freshStackOf(mergeRun, stack) : { change };
}

function settingsChangeOf(mergeRun, stack) {
  const settings = repositorySettingsOf(mergeRun);

  return settings.defaultBranch === mergeRun.defaultBranch
    ? strandingReasonOf(settings, stack)
    : `default branch changed to ${settings.defaultBranch}`;
}

function freshStackOf(mergeRun, stack) {
  const fresh = openPullRequests(mergeRun);

  if (fresh.isTruncated) {
    return { change: `over ${pageSize} open pull requests` };
  }

  const isSameBottom = (pullRequest) => pullRequest.number === stack[0].number;
  const freshBottom = fresh.pullRequests.find(isSameBottom);
  const change = bottomChangeOf(freshBottom, mergeRun.defaultBranch);

  if (change !== undefined) {
    return { change };
  }

  const freshChain = stackFrom(freshBottom, fresh.pullRequests);

  return isSameStack(freshChain, stack)
    ? { stack: freshChain.stack }
    : { change: "stack or heads changed" };
}

function bottomChangeOf(freshBottom, defaultBranch) {
  if (freshBottom === undefined) {
    return "bottom is no longer open";
  }

  return freshBottom.baseRefName === defaultBranch
    ? undefined
    : "bottom no longer targets the default branch";
}

// The repository settings a merge depends on: where stacks merge to, and
// whether GitHub deletes a merged pull request's head branch.
function repositorySettingsOf({ repository, gh }) {
  const settings = JSON.parse(
    gh(`repo view ${repository} --json defaultBranchRef,deleteBranchOnMerge`),
  );

  return {
    defaultBranch: settings.defaultBranchRef.name,
    deletesMergedBranches: settings.deleteBranchOnMerge,
  };
}

// GitHub retargets what is left of a partly merged stack to the default
// branch only when it deletes merged head branches; otherwise the rest would
// stay based on a merged branch, where no merge run finds it. Undefined when
// the stack cannot strand.
function strandingReasonOf({ deletesMergedBranches }, stack) {
  return stack.length > 1 && !deletesMergedBranches
    ? "merged head branches are kept, so a partly merged stack would strand"
    : undefined;
}

// A partial list could hide a stack member, so a list over one page of pull
// requests is truncated and nothing should merge.
function openPullRequests({ repository, gh }) {
  const [owner, name] = repository.split("/");
  const response = JSON.parse(
    gh("api graphql", { owner, name, query: openPullRequestsQuery }),
  );
  const { pullRequests } = response.data.repository;

  return pullRequests.pageInfo.hasNextPage
    ? { isTruncated: true }
    : { isTruncated: false, pullRequests: pullRequests.nodes };
}

// A stack is the chain of pull requests whose base is the head of the one
// below it, starting from one based on the default branch. A chain that
// forks, loops back on itself, or carries a fork's pull request is tangled:
// a fork's base branch is this repository's, but its head branch is not.
function stackFrom(bottom, pullRequests) {
  const stack = [bottom];
  const seen = new Set([bottom.number]);

  for (;;) {
    const top = stack.at(-1);
    const isAboveTop = (pullRequest) =>
      pullRequest.baseRefName === top.headRefName;
    const above = pullRequests.filter(isAboveTop);

    if (above.length === 0) {
      return { isTangled: false, stack };
    }

    const tangle = tangleOf(above, seen);

    if (tangle !== undefined) {
      return { isTangled: true, tangle };
    }

    seen.add(above[0].number);
    stack.push(above[0]);
  }
}

// Undefined when the single pull request above can join the stack.
function tangleOf(above, seen) {
  if (above.length > 1 || seen.has(above[0].number)) {
    return "stack forks or loops";
  }

  return above[0].isCrossRepository
    ? `fork pull request ${labelOf(above[0])} builds on the stack`
    : undefined;
}

function isSameStack(freshChain, stack) {
  const isUnchanged = (pullRequest, index) =>
    pullRequest.number === stack[index].number &&
    pullRequest.headRefOid === stack[index].headRefOid;

  return (
    !freshChain.isTangled &&
    freshChain.stack.length === stack.length &&
    freshChain.stack.every(isUnchanged)
  );
}

// Undefined when no pull request in the stack is blocked.
function blockedReasonOf(stack) {
  const lines = blockedLinesOf(stack);

  return lines.length > 0 ? lines.join("; ") : undefined;
}

function blockedLinesOf(stack) {
  const toBlockers = (pullRequest) => [pullRequest, blockersOf(pullRequest)];
  const isBlocked = ([, blockers]) => blockers.length > 0;
  const toLine = ([pullRequest, blockers]) =>
    `${labelOf(pullRequest)} ${blockers.join(", ")}`;

  return stack.map(toBlockers).filter(isBlocked).map(toLine);
}

function blockersOf(pullRequest) {
  const runCheck = (check) => check(pullRequest);
  const isBlocker = (result) => result !== undefined;

  return blockerChecks.map(runCheck).filter(isBlocker);
}

function blockerIf(isBlocked, description) {
  return isBlocked ? description : undefined;
}

function checksBlockerOf(state) {
  return blockerIf(state !== "SUCCESS", `checks ${state ?? "none"}`);
}

function unresolvedBlockerOf(threads) {
  const isUnresolved = (thread) => !thread.isResolved;
  const count = threads.filter(isUnresolved).length;
  const noun = count === 1 ? "thread" : "threads";

  return blockerIf(count > 0, `${count} unresolved ${noun}`);
}

function mergeStack({ gh }, stack) {
  try {
    const mergeOutput = gh(mergeCommandFor(stack)).trim();

    return { status: "merged", stack, mergeOutput };
  } catch (error) {
    return { status: "failed", stack, error: error.message };
  }
}

// gh stack merge is all-or-nothing: if any pull request cannot merge, none
// do. Should a stack still end up partly merged, GitHub retargets the rest
// to the default branch, where the next run picks them up; stacks are held
// while merged head branches are kept, which would stop that retargeting.
//
// It takes no head commits, and the recheck cannot see what changes during
// the merge itself, so branch protection refuses those instead: a pushed
// head has no passing required checks and loses its approval, and a new
// review thread is unresolved. Every run confirms that protection first
// (protectionRefusalOf). A lone pull request is also pinned to the checked
// head.
//
// No GitHub merge call pins the base branch, so a pull request retargeted
// after the recheck merges into its new base. Retargeting takes write
// access, which can already merge into that base directly, so the window
// grants nothing new.
function mergeCommandFor(stack) {
  const top = stack.at(-1);

  return stack.length === 1
    ? `pr merge ${top.number} --squash --match-head-commit ${top.headRefOid}`
    : `stack merge ${top.number} --yes --squash`;
}

function reportOutcomes(output, outcomes) {
  const report = (outcome) => reportOutcome(output, outcome);
  const failures = failuresOf(outcomes);

  outcomes.forEach(report);

  if (failures.length === 0) {
    return exitCodes.success;
  }

  // Only stacks that passed every check are merged, so a failure is
  // unexpected and should fail the run.
  output.error(`Merges failed:\n${failures.join("\n")}`);

  return exitCodes.failure;
}

function reportOutcome(output, outcome) {
  if (outcome.status === "held") {
    output.log(`${labelOf(outcome.bottom)}: ${outcome.holdReason}`);
  }

  if (outcome.status === "merged") {
    const { stack, mergeOutput } = outcome;

    output.log(`${labelOf(stack[0])}: merged ${stack.map(labelOf).join(", ")}`);
    output.log(mergeOutput);
  }
}

function failuresOf(outcomes) {
  const isFailed = (outcome) => outcome.status === "failed";
  const toFailureLine = ({ stack, error }) => `${labelOf(stack[0])}: ${error}`;

  return outcomes.filter(isFailed).map(toFailureLine);
}

function labelOf(pullRequest) {
  return `#${pullRequest.number}`;
}
