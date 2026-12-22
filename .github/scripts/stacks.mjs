// A stack is the chain of pull requests whose base is the head of the one
// below it, starting from one based on the default branch. A chain that
// forks, loops back on itself, or carries a fork's pull request is tangled:
// a fork's base branch is this repository's, but its head branch is not.
export function stackFrom(bottom, pullRequests) {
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

export function isSameStack(freshChain, stack) {
  const isUnchanged = (pullRequest, index) =>
    pullRequest.number === stack[index].number &&
    pullRequest.headRefOid === stack[index].headRefOid;

  return (
    !freshChain.isTangled &&
    freshChain.stack.length === stack.length &&
    freshChain.stack.every(isUnchanged)
  );
}

// GitHub retargets what is left of a partly merged stack to the default
// branch only when it deletes merged head branches; otherwise the rest would
// stay based on a merged branch, where no merge run finds it. Undefined when
// the stack cannot strand.
export function strandingReasonOf({ deletesMergedBranches }, stack) {
  return stack.length > 1 && !deletesMergedBranches
    ? "merged head branches are kept, so a partly merged stack would strand"
    : undefined;
}

export function labelOf(pullRequest) {
  return `#${pullRequest.number}`;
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
