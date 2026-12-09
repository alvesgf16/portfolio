// Pop the current scope and report when it mixed native HTML with custom
// components.

export function exitScope(context, scopeStack, node) {
  if (isTopScope(scopeStack, node)) {
    reportMixedElementsIfNeeded(context, scopeStack.pop(), node);
  }
}

function isTopScope(scopeStack, node) {
  return topScopeOf(scopeStack)?.node === node;
}

function topScopeOf(scopeStack) {
  return scopeStack.at(-1);
}

function reportMixedElementsIfNeeded(context, component, node) {
  if (hasMixedElements(component)) {
    reportMixedElements(context, component, node);
  }
}

function hasMixedElements(component) {
  const { intrinsic, custom } = component;

  return hasElements(intrinsic) && hasElements(custom);
}

function hasElements(elements) {
  return elements.size > 0;
}

function reportMixedElements(context, component, node) {
  context.report({
    node,
    messageId: "mixed",
    data: mixedElementsMessageData(component),
  });
}

function mixedElementsMessageData(component) {
  return {
    name: component.name,
    intrinsic: formattedElements(component.intrinsic),
    custom: formattedElements(component.custom),
  };
}

function formattedElements(elements) {
  return [...elements].join(", ");
}
