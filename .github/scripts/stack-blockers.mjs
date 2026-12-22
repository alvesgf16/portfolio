import { pageSize } from "./open-pull-requests.mjs";
import { labelOf } from "./stacks.mjs";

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

// Undefined when no pull request in the stack is blocked.
export function blockedReasonOf(stack) {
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
