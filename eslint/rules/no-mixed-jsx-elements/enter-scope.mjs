// Push a scope when a named function opens. Nested render callbacks (e.g.
// .map) stay with the parent because they have no declarator name; nested
// named functions get their own scope. Names come from the declaration even
// when wrapped in a component HOC or used as an object / class property.

import { inferredFunctionNameOf } from "./inferred-function-name.mjs";

const DEFAULT_EXPORT_NAME = "default export";
const MODULE_SCOPE_NAME = "module";

const AstNodeType = Object.freeze({
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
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

function isExportDefaultDeclaration(node) {
  return node?.type === AstNodeType.ExportDefaultDeclaration;
}
