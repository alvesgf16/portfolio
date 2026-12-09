// Shared ESTree / JSX / TS node-type predicates for local ESLint rules.

const AstNodeType = Object.freeze({
  AssignmentExpression: "AssignmentExpression",
  CallExpression: "CallExpression",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  Identifier: "Identifier",
  JSXIdentifier: "JSXIdentifier",
  JSXMemberExpression: "JSXMemberExpression",
  JSXNamespacedName: "JSXNamespacedName",
  Literal: "Literal",
  MemberExpression: "MemberExpression",
  MethodDefinition: "MethodDefinition",
  PrivateIdentifier: "PrivateIdentifier",
  Property: "Property",
  PropertyDefinition: "PropertyDefinition",
  VariableDeclarator: "VariableDeclarator",
});

export function isAssignmentExpression(node) {
  return node?.type === AstNodeType.AssignmentExpression;
}

export function isCallExpression(node) {
  return node?.type === AstNodeType.CallExpression;
}

export function isExportDefaultDeclaration(node) {
  return node?.type === AstNodeType.ExportDefaultDeclaration;
}

export function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}

export function isJsxIdentifier(node) {
  return node?.type === AstNodeType.JSXIdentifier;
}

export function isJsxMemberExpression(node) {
  return node?.type === AstNodeType.JSXMemberExpression;
}

export function isJsxNamespacedName(node) {
  return node?.type === AstNodeType.JSXNamespacedName;
}

export function isLiteralString(node) {
  return node?.type === AstNodeType.Literal && typeof node.value === "string";
}

export function isMemberExpression(node) {
  return node?.type === AstNodeType.MemberExpression;
}

export function isMethodDefinition(node) {
  return node?.type === AstNodeType.MethodDefinition;
}

export function isPrivateIdentifier(node) {
  return node?.type === AstNodeType.PrivateIdentifier;
}

export function isProperty(node) {
  return node?.type === AstNodeType.Property;
}

export function isPropertyDefinition(node) {
  return node?.type === AstNodeType.PropertyDefinition;
}

export function isVariableDeclarator(node) {
  return node?.type === AstNodeType.VariableDeclarator;
}
