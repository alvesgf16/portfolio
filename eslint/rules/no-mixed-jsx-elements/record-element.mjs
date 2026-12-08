// Record each JSX opening element on the current component as native HTML or a
// custom component. Fragments are ignored.

const STARTS_WITH_LOWERCASE = /^[a-z]/;

const AstNodeType = Object.freeze({
  JSXIdentifier: "JSXIdentifier",
  JSXMemberExpression: "JSXMemberExpression",
});

const ElementKind = Object.freeze({
  custom: "custom",
  intrinsic: "intrinsic",
});

export function recordElement(context, componentStack, node) {
  const component = topComponentOf(componentStack);
  const kind = elementKindOf(node.name);

  if (canRecordElement(component, kind)) {
    addElementTo(component, kind, elementNameOf(context, node));
  }
}

function topComponentOf(componentStack) {
  return componentStack.at(-1);
}

function elementKindOf(nameNode) {
  if (isFragment(nameNode)) {
    return null;
  }

  if (isJsxMemberExpression(nameNode)) {
    return ElementKind.custom;
  }

  if (isJsxIdentifier(nameNode)) {
    return kindOfElementName(nameNode.name);
  }

  return null;
}

function isFragment(nameNode) {
  return (
    (isJsxMemberExpression(nameNode) && isReactFragment(nameNode)) ||
    isFragmentName(nameNode)
  );
}

function isJsxMemberExpression(nameNode) {
  return nameNode?.type === AstNodeType.JSXMemberExpression;
}

function isReactFragment(nameNode) {
  return (
    nameNode.object.name === "React" && nameNode.property.name === "Fragment"
  );
}

function isFragmentName(nameNode) {
  return nameNode.name === "Fragment";
}

function isJsxIdentifier(nameNode) {
  return nameNode?.type === AstNodeType.JSXIdentifier;
}

function kindOfElementName(name) {
  return startsWithLowercase(name) ? ElementKind.intrinsic : ElementKind.custom;
}

function startsWithLowercase(name) {
  return STARTS_WITH_LOWERCASE.test(name);
}

function canRecordElement(component, kind) {
  return component !== undefined && kind !== null;
}

function addElementTo(component, kind, elementName) {
  component[kind].add(`<${elementName}>`);
}

function elementNameOf(context, node) {
  return context.sourceCode.getText(node.name);
}
