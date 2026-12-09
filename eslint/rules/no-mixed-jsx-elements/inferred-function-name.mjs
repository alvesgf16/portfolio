// Infer a name from variable, object/class property, or component-wrapper
// (memo/forwardRef) binding. Also unwraps TS as/satisfies. Collection
// callbacks such as .map are not wrappers.

const DEFAULT_EXPORT_NAME = "default export";
const STARTS_WITH_UPPERCASE = /^[A-Z]/;

const AstNodeType = Object.freeze({
  CallExpression: "CallExpression",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  Identifier: "Identifier",
  Literal: "Literal",
  MemberExpression: "MemberExpression",
  MethodDefinition: "MethodDefinition",
  PrivateIdentifier: "PrivateIdentifier",
  Property: "Property",
  PropertyDefinition: "PropertyDefinition",
  VariableDeclarator: "VariableDeclarator",
});

const TYPE_WRAPPER_TYPES = new Set([
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);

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

  if (isComponentWrapperCall(parent, node) || isTypeWrapper(parent, node)) {
    return outermostWrapperOf(parent);
  }

  return node;
}

function isComponentWrapperCall(parent, node) {
  return (
    parent?.type === AstNodeType.CallExpression &&
    parent.arguments.includes(node) &&
    isComponentWrapperCallee(parent.callee)
  );
}

function isTypeWrapper(parent, node) {
  return TYPE_WRAPPER_TYPES.has(parent?.type) && parent.expression === node;
}

function isComponentWrapperCallee(callee) {
  return isIdentifier(callee) || isNamespacedWrapperCallee(callee);
}

function isNamespacedWrapperCallee(callee) {
  return (
    callee?.type === AstNodeType.MemberExpression &&
    isIdentifier(callee.object) &&
    STARTS_WITH_UPPERCASE.test(callee.object.name)
  );
}

function variableNameOf(node) {
  const { parent } = node;

  return isVariableInitializer(node) ? bindingNameOf(parent.id) : undefined;
}

function isVariableInitializer(node) {
  const { parent } = node;

  return (
    parent?.type === AstNodeType.VariableDeclarator && parent.init === node
  );
}

function propertyNameOf(node) {
  const { parent } = node;

  return isPropertyValue(node) ? bindingNameOf(parent.key) : undefined;
}

function isPropertyValue(node) {
  const { parent } = node;

  return NAMED_PROPERTY_PARENT_TYPES.has(parent?.type) && parent.value === node;
}

function defaultExportNameOf(node) {
  return node.parent?.type === AstNodeType.ExportDefaultDeclaration
    ? DEFAULT_EXPORT_NAME
    : undefined;
}

function bindingNameOf(node) {
  if (isIdentifier(node)) {
    return node.name;
  }

  if (node?.type === AstNodeType.PrivateIdentifier) {
    return `#${node.name}`;
  }

  return isStringLiteral(node) ? node.value : undefined;
}

function isStringLiteral(node) {
  return node?.type === AstNodeType.Literal && typeof node.value === "string";
}

function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}
