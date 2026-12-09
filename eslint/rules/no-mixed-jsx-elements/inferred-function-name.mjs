// Infer a name from variable, object/class property, or component-wrapper
// (memo/forwardRef) binding. Collection callbacks such as .map are not wrappers.

const DEFAULT_EXPORT_NAME = "default export";
const STARTS_WITH_UPPERCASE = /^[A-Z]/;

const AstNodeType = Object.freeze({
  CallExpression: "CallExpression",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  Identifier: "Identifier",
  MemberExpression: "MemberExpression",
  MethodDefinition: "MethodDefinition",
  Property: "Property",
  PropertyDefinition: "PropertyDefinition",
  VariableDeclarator: "VariableDeclarator",
});

const NAMED_PROPERTY_PARENT_TYPES = new Set([
  AstNodeType.Property,
  AstNodeType.MethodDefinition,
  AstNodeType.PropertyDefinition,
]);

export function inferredFunctionNameOf(node) {
  const wrapped = outermostWrapperOf(node);

  return (
    variableNameOf(wrapped) ??
    propertyNameOf(wrapped) ??
    defaultExportNameOf(wrapped)
  );
}

function outermostWrapperOf(node) {
  const { parent } = node;

  return isComponentWrapperCall(parent, node)
    ? outermostWrapperOf(parent)
    : node;
}

function isComponentWrapperCall(parent, node) {
  return (
    isCallExpression(parent) &&
    parent.arguments.includes(node) &&
    isComponentWrapperCallee(parent.callee)
  );
}

function isCallExpression(node) {
  return node?.type === AstNodeType.CallExpression;
}

function isComponentWrapperCallee(callee) {
  return isIdentifier(callee) || isNamespacedWrapperCallee(callee);
}

function isNamespacedWrapperCallee(callee) {
  return (
    isMemberExpression(callee) &&
    isIdentifier(callee.object) &&
    STARTS_WITH_UPPERCASE.test(callee.object.name)
  );
}

function isMemberExpression(node) {
  return node?.type === AstNodeType.MemberExpression;
}

function variableNameOf(node) {
  const { parent } = node;

  return isVariableInitializer(node) ? identifierNameOf(parent.id) : undefined;
}

function isVariableInitializer(node) {
  const { parent } = node;

  return (
    parent?.type === AstNodeType.VariableDeclarator && parent.init === node
  );
}

function propertyNameOf(node) {
  const { parent } = node;

  return isPropertyValue(node) ? identifierNameOf(parent.key) : undefined;
}

function isPropertyValue(node) {
  const { parent } = node;

  return isNamedPropertyParent(parent) && parent.value === node;
}

function isNamedPropertyParent(node) {
  return NAMED_PROPERTY_PARENT_TYPES.has(node?.type);
}

function defaultExportNameOf(node) {
  return node.parent?.type === AstNodeType.ExportDefaultDeclaration
    ? DEFAULT_EXPORT_NAME
    : undefined;
}

function identifierNameOf(node) {
  return isIdentifier(node) ? node.name : undefined;
}

function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}
