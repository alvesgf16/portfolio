// Push a scope when a named function opens. Nested render callbacks (e.g.
// .map) stay with the parent because they have no declarator name; nested
// named functions get their own scope. Names come from the declaration even
// when wrapped in a call or used as an object property.

const DEFAULT_EXPORT_NAME = "default export";
const MODULE_SCOPE_NAME = "module";

const AstNodeType = Object.freeze({
  CallExpression: "CallExpression",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  FunctionDeclaration: "FunctionDeclaration",
  Identifier: "Identifier",
  Property: "Property",
  VariableDeclarator: "VariableDeclarator",
});

export function enterModule(scopeStack, node) {
  scopeStack.push(emptyScope(node, MODULE_SCOPE_NAME));
}

export function enterFunction(scopeStack, node) {
  const name = functionNameOf(node);

  if (name !== undefined) {
    scopeStack.push(emptyScope(node, name));
  }
}

function emptyScope(node, name) {
  return { node, name, intrinsic: new Set(), custom: new Set() };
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

  return isCallExpression(parent) ? outermostWrapperOf(parent) : node;
}

function isCallExpression(node) {
  return node?.type === AstNodeType.CallExpression;
}

function inferredFunctionNameOf(node) {
  return (
    variableNameOf(node) ?? propertyNameOf(node) ?? defaultExportNameOf(node)
  );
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

function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}

function propertyNameOf(node) {
  const { parent } = node;

  return isPropertyValue(node) ? identifierNameOf(parent.key) : undefined;
}

function isPropertyValue(node) {
  const { parent } = node;

  return isProperty(parent) && parent.value === node;
}

function isProperty(node) {
  return node?.type === AstNodeType.Property;
}
