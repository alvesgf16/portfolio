// Pop the component and report when it mixed native HTML with custom
// components.

export function exitComponent(context, componentStack, node) {
  if (isTopComponent(componentStack, node)) {
    reportMixedElementsIfNeeded(context, componentStack.pop(), node);
  }
}

function isTopComponent(componentStack, node) {
  return topComponentOf(componentStack)?.node === node;
}

function topComponentOf(componentStack) {
  return componentStack.at(-1);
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
