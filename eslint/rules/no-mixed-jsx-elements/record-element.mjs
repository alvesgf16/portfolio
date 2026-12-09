// Record each JSX opening element on the current scope as native HTML or a
// custom component. Fragments are ignored; namespaced tags count as native.

const STARTS_WITH_LOWERCASE = /^[a-z]/;

const AstNodeType = Object.freeze({
  JSXIdentifier: "JSXIdentifier",
  JSXMemberExpression: "JSXMemberExpression",
  JSXNamespacedName: "JSXNamespacedName",
});

const ElementKind = Object.freeze({
  custom: "custom",
  intrinsic: "intrinsic",
});

export function recordElement(context, scopeStack, node) {
  const scope = topScopeOf(scopeStack);
  const kind = elementKindOf(node.name);

  if (canRecordElement(scope, kind)) {
    addElementTo(scope, kind, elementNameOf(context, node));
  }
}

function topScopeOf(scopeStack) {
  return scopeStack.at(-1);
}

function elementKindOf(nameNode) {
  if (isFragment(nameNode)) {
    return null;
  }

  if (isJsxMemberExpression(nameNode)) {
    return ElementKind.custom;
  }

  if (isJsxNamespacedName(nameNode)) {
    return ElementKind.intrinsic;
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
  // Bare <Fragment> is React.Fragment by design; a custom component with that
  // name is out of scope for this rule.
  return nameNode.name === "Fragment";
}

function isJsxNamespacedName(nameNode) {
  return nameNode?.type === AstNodeType.JSXNamespacedName;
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

function canRecordElement(scope, kind) {
  return scope !== undefined && kind !== null;
}

function addElementTo(scope, kind, elementName) {
  scope[kind].add(`<${elementName}>`);
}

function elementNameOf(context, node) {
  return context.sourceCode.getText(node.name);
}
