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
  const defaultBranch = defaultBranchName({ repository, gh });
  const mergeRun = { repository, gh, defaultBranch };
  const open = openPullRequests(mergeRun);

  if (open.isTruncated) {
    output.error(`Over ${pageSize} open pull requests; merge by hand.`);

    return exitCodes.failure;
  }

  const isBottomCandidate = (pullRequest) =>
    !pullRequest.isCrossRepository && pullRequest.baseRefName === defaultBranch;
  const toOutcome = (bottom) =>
    mergeStackFrom(mergeRun, bottom, open.pullRequests);

  return reportOutcomes(
    output,
    open.pullRequests.filter(isBottomCandidate).map(toOutcome),
  );
}

function defaultBranchName({ repository, gh }) {
  return gh(
    `repo view ${repository} --json defaultBranchRef --jq .defaultBranchRef.name`,
  ).trim();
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
  return blockedReasonOf(stack) ?? recheckHoldReasonOf(mergeRun, stack);
}

// Rereads every pull request right before merging and repeats the whole
// check, so anything that changed since the first read holds the stack until
// the next run.
function recheckHoldReasonOf(mergeRun, stack) {
  const recheck = recheckedStackOf(mergeRun, stack);
  const reason = recheck.change ?? blockedReasonOf(recheck.stack);

  return reason === undefined ? undefined : `${reason}, next run`;
}

// Returns the reread stack, or the change that keeps it from merging now.
function recheckedStackOf(mergeRun, stack) {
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
// do. Should a stack still end up partly merged, deleting merged head
// branches makes GitHub retarget the rest to the default branch, where the
// next run picks them up.
//
// It takes no head commits, and the recheck cannot see what changes during
// the merge itself, so branch protection refuses those instead: a pushed
// head has no passing required checks and loses its approval, and a new
// review thread is unresolved. A lone pull request is also pinned to the
// checked head. `factory github` checks every one of these settings.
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
