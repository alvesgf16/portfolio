import {
  openPullRequests,
  pageSize,
  repositorySettingsOf,
} from "./open-pull-requests.mjs";
import { blockedReasonOf } from "./stack-blockers.mjs";
import { isSameStack, stackFrom, strandingReasonOf } from "./stacks.mjs";

// Rereads the repository settings and every pull request right before
// merging and repeats the whole check, so anything that changed since the
// first read holds the stack until the next run. Undefined when nothing
// holds it.
export function recheckHoldReasonOf(mergeRun, stack) {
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
