// Pop the current scope and report when it mixed native HTML with custom
// components.

import { topScopeOf } from "../../lib/top-scope-of.mjs";

export function exitScope(context, scopeStack, node) {
  if (isTopScope(scopeStack, node)) {
    reportMixedElementsIfNeeded(context, scopeStack.pop(), node);
  }
}

function isTopScope(scopeStack, node) {
  return topScopeOf(scopeStack)?.node === node;
}

function reportMixedElementsIfNeeded(context, scope, node) {
  if (hasMixedElements(scope)) {
    reportMixedElements(context, scope, node);
  }
}

function hasMixedElements(scope) {
  const { intrinsic, custom } = scope;

  return hasElements(intrinsic) && hasElements(custom);
}

function hasElements(elements) {
  return elements.size > 0;
}

function reportMixedElements(context, scope, node) {
  context.report({
    node,
    messageId: "mixed",
    data: mixedElementsMessageData(scope),
  });
}

function mixedElementsMessageData(scope) {
  return {
    name: scope.name,
    intrinsic: formattedElements(scope.intrinsic),
    custom: formattedElements(scope.custom),
  };
}

function formattedElements(elements) {
  return [...elements].join(", ");
}
