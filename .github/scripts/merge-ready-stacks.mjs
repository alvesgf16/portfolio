import { exitCodes, reportOutcomes } from "./merge-report.mjs";
import {
  openPullRequests,
  pageSize,
  repositorySettingsOf,
} from "./open-pull-requests.mjs";
import { blockedReasonOf } from "./stack-blockers.mjs";
import { recheckHoldReasonOf } from "./stack-recheck.mjs";
import { stackFrom, strandingReasonOf } from "./stacks.mjs";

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
  const open = openPullRequests(mergeRun);

  if (open.isTruncated) {
    output.error(`Over ${pageSize} open pull requests; merge by hand.`);

    return exitCodes.failure;
  }

  const isBottomCandidate = (pullRequest) =>
    !pullRequest.isCrossRepository &&
    pullRequest.baseRefName === settings.defaultBranch;
  const toOutcome = (bottom) =>
    mergeStackFrom(mergeRun, bottom, open.pullRequests);

  return reportOutcomes(
    output,
    open.pullRequests.filter(isBottomCandidate).map(toOutcome),
  );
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
// review thread is unresolved. A lone pull request is also pinned to the
// checked head. `factory github` checks every one of these settings.
function mergeCommandFor(stack) {
  const top = stack.at(-1);

  return stack.length === 1
    ? `pr merge ${top.number} --squash --match-head-commit ${top.headRefOid}`
    : `stack merge ${top.number} --yes --squash`;
}
