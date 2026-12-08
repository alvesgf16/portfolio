// Push a component when a named component function opens. Nested render
// callbacks (e.g. .map) stay with the parent; nested named components get
// their own scope. Names still come from the declaration when wrapped with
// memo or forwardRef, or when the component is a default export.

const STARTS_WITH_UPPERCASE = /^[A-Z]/;
const DEFAULT_EXPORT_NAME = "default export";
const COMPONENT_WRAPPER_NAMES = new Set(["memo", "forwardRef"]);

const AstNodeType = Object.freeze({
  CallExpression: "CallExpression",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  FunctionDeclaration: "FunctionDeclaration",
  Identifier: "Identifier",
  VariableDeclarator: "VariableDeclarator",
});

export function enterComponent(componentStack, node) {
  const name = functionNameOf(node);

  if (isComponentName(name)) {
    componentStack.push({
      node,
      name,
      intrinsic: new Set(),
      custom: new Set(),
    });
  }
}

function functionNameOf(node) {
  return isFunctionDeclaration(node)
    ? declaredFunctionNameOf(node)
    : inferredFunctionNameOf(outermostWrapperOf(node));
}

function isFunctionDeclaration(node) {
  return node.type === AstNodeType.FunctionDeclaration;
}

function declaredFunctionNameOf(node) {
  return node.id?.name ?? defaultExportNameOf(node);
}

function defaultExportNameOf(node) {
  return isExportDefaultDeclaration(node.parent)
    ? DEFAULT_EXPORT_NAME
    : undefined;
}

function isExportDefaultDeclaration(node) {
  return node?.type === AstNodeType.ExportDefaultDeclaration;
}

function outermostWrapperOf(node) {
  const { parent } = node;

  return isComponentWrapperExpression(parent)
    ? outermostWrapperOf(parent)
    : node;
}

function isComponentWrapperExpression(node) {
  return isCallExpression(node) && isComponentWrapperCall(node);
}

function isCallExpression(node) {
  return node?.type === AstNodeType.CallExpression;
}

function isComponentWrapperCall(node) {
  return COMPONENT_WRAPPER_NAMES.has(calleeNameOf(node.callee));
}

function calleeNameOf(node) {
  return isIdentifier(node) ? node.name : node?.property?.name;
}

function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}

function inferredFunctionNameOf(node) {
  return variableNameOf(node) ?? defaultExportNameOf(node);
}

function variableNameOf(node) {
  const { parent } = node;

  return isVariableInitializer(node) ? identifierNameOf(parent.id) : undefined;
}

function isVariableInitializer(node) {
  const { parent } = node;

  return isVariableDeclarator(parent) && isInitializerOf(parent, node);
}

function isVariableDeclarator(node) {
  return node?.type === AstNodeType.VariableDeclarator;
}

function isInitializerOf(parent, node) {
  return parent.init === node;
}

function identifierNameOf(node) {
  return isIdentifier(node) ? node.name : undefined;
}

function isComponentName(name) {
  return (
    name !== undefined &&
    (isDefaultExportName(name) || startsWithUppercase(name))
  );
}

function isDefaultExportName(name) {
  return name === DEFAULT_EXPORT_NAME;
}

function startsWithUppercase(name) {
  return STARTS_WITH_UPPERCASE.test(name);
}
