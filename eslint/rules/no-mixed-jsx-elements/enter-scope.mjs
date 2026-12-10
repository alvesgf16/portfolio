// Push a scope when a named function opens. Nested render callbacks (e.g.
// .map) stay with the parent because they have no declarator name; nested
// named functions get their own scope. Names come from the declaration,
// assignment target, or property even when wrapped in a component HOC
// (including withOptions()(fn)).

import {
  isAssignmentExpression,
  isCallExpression,
  isExportDefaultDeclaration,
  isIdentifier,
  isLiteralString,
  isMemberExpression,
  isMethodDefinition,
  isPrivateIdentifier,
  isProperty,
  isPropertyDefinition,
  isVariableDeclarator,
} from "../../lib/ast-node-type.mjs";

const DEFAULT_EXPORT_NAME = "default export";
const MODULE_SCOPE_NAME = "module";

const COMPONENT_WRAPPER_NAMES = new Set([
  "forwardRef",
  "memo",
  "observer",
  "withOptions",
]);

const TYPE_WRAPPER_TYPES = new Set([
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);

export function enterModule(scopeStack, node) {
  scopeStack.push(emptyScope(node, MODULE_SCOPE_NAME));
}

function emptyScope(node, name) {
  return { node, name, intrinsic: new Set(), custom: new Set() };
}

export function enterFunction(scopeStack, node) {
  const name = functionNameOf(node);

  if (name !== undefined) {
    scopeStack.push(emptyScope(node, name));
  }
}

function functionNameOf(node) {
  return declaredFunctionNameOf(node) ?? inferredFunctionNameOf(node);
}

function declaredFunctionNameOf(node) {
  return node.id?.name ?? defaultExportNameOf(node);
}

function defaultExportNameOf(node) {
  return isExportDefaultDeclaration(node.parent)
    ? DEFAULT_EXPORT_NAME
    : undefined;
}

function inferredFunctionNameOf(node) {
  const wrapped = outermostWrapperOf(node);

  return (
    variableNameOf(wrapped) ??
    assignmentNameOf(wrapped) ??
    propertyNameOf(wrapped) ??
    defaultExportNameOf(wrapped)
  );
}

function outermostWrapperOf(node) {
  const { parent } = node;

  return isComponentWrapperCall(parent, node) || isTypeWrapper(parent, node)
    ? outermostWrapperOf(parent)
    : node;
}

function isComponentWrapperCall(parent, node) {
  return (
    isCallExpression(parent) &&
    isArgumentOf(parent, node) &&
    isComponentWrapperCallee(parent.callee)
  );
}

function isArgumentOf(parent, node) {
  return parent.arguments.includes(node);
}

function isComponentWrapperCallee(callee) {
  return (
    isKnownWrapperIdentifier(callee) ||
    isNamespacedWrapperCallee(callee) ||
    isResultOfWrapperCall(callee)
  );
}

function isKnownWrapperIdentifier(callee) {
  return isIdentifier(callee) && isKnownWrapperName(callee.name);
}

function isNamespacedWrapperCallee(callee) {
  return (
    isMemberExpression(callee) &&
    isIdentifier(callee.property) &&
    isKnownWrapperName(callee.property.name)
  );
}

function isKnownWrapperName(name) {
  return COMPONENT_WRAPPER_NAMES.has(name);
}

// withOptions()(fn): the callee is the value returned by calling withOptions.
function isResultOfWrapperCall(callee) {
  return isCallExpression(callee) && isComponentWrapperCallee(callee.callee);
}

function isTypeWrapper(parent, node) {
  return TYPE_WRAPPER_TYPES.has(parent?.type) && parent.expression === node;
}

function variableNameOf(node) {
  const { parent } = node;

  return isVariableDeclarator(parent) && parent.init === node
    ? staticNameOf(parent.id)
    : undefined;
}

function assignmentNameOf(node) {
  const { parent } = node;

  return isAssignmentRightHandSide(node)
    ? staticNameOfAssignmentTarget(parent.left)
    : undefined;
}

function isAssignmentRightHandSide(node) {
  const { parent } = node;

  return isAssignmentExpression(parent) && parent.right === node;
}

function staticNameOfAssignmentTarget(node) {
  return staticNameOf(node) ?? memberPropertyNameOf(node);
}

function memberPropertyNameOf(node) {
  return isMemberExpression(node) ? staticNameOf(node.property) : undefined;
}

function propertyNameOf(node) {
  const { parent } = node;

  return isPropertyValue(node) ? staticNameOf(parent.key) : undefined;
}

function isPropertyValue(node) {
  const { parent } = node;

  return hasValue(parent) && isValueOf(parent, node);
}

function hasValue(node) {
  return (
    isProperty(node) || isMethodDefinition(node) || isPropertyDefinition(node)
  );
}

function isValueOf(parent, node) {
  return parent.value === node;
}

function staticNameOf(node) {
  return (
    identifierNameOf(node) ??
    privateIdentifierTextOf(node) ??
    literalStringValueOf(node)
  );
}

function identifierNameOf(node) {
  return isIdentifier(node) ? node.name : undefined;
}

function privateIdentifierTextOf(node) {
  return isPrivateIdentifier(node) ? `#${node.name}` : undefined;
}

function literalStringValueOf(node) {
  return isLiteralString(node) ? node.value : undefined;
}
