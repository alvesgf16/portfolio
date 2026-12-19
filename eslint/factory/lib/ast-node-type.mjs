// Shared ESTree / JSX / TS node-type predicates for local ESLint rules.

const AstNodeType = Object.freeze({
  AssignmentExpression: "AssignmentExpression",
  AssignmentPattern: "AssignmentPattern",
  CallExpression: "CallExpression",
  ExportAllDeclaration: "ExportAllDeclaration",
  ExportDefaultDeclaration: "ExportDefaultDeclaration",
  ExportNamedDeclaration: "ExportNamedDeclaration",
  ExpressionStatement: "ExpressionStatement",
  Identifier: "Identifier",
  ImportDeclaration: "ImportDeclaration",
  JSXIdentifier: "JSXIdentifier",
  JSXMemberExpression: "JSXMemberExpression",
  JSXNamespacedName: "JSXNamespacedName",
  Literal: "Literal",
  MemberExpression: "MemberExpression",
  MethodDefinition: "MethodDefinition",
  PrivateIdentifier: "PrivateIdentifier",
  Property: "Property",
  PropertyDefinition: "PropertyDefinition",
  TSImportEqualsDeclaration: "TSImportEqualsDeclaration",
  TSInterfaceDeclaration: "TSInterfaceDeclaration",
  TSModuleDeclaration: "TSModuleDeclaration",
  TSTypeAliasDeclaration: "TSTypeAliasDeclaration",
  VariableDeclarator: "VariableDeclarator",
});

export function isAssignmentExpression(node) {
  return node?.type === AstNodeType.AssignmentExpression;
}

export function isAssignmentPattern(node) {
  return node?.type === AstNodeType.AssignmentPattern;
}

export function isCallExpression(node) {
  return node?.type === AstNodeType.CallExpression;
}

export function isExportAllDeclaration(node) {
  return node?.type === AstNodeType.ExportAllDeclaration;
}

export function isExportDefaultDeclaration(node) {
  return node?.type === AstNodeType.ExportDefaultDeclaration;
}

export function isExportNamedDeclaration(node) {
  return node?.type === AstNodeType.ExportNamedDeclaration;
}

export function isExpressionStatement(node) {
  return node?.type === AstNodeType.ExpressionStatement;
}

export function isIdentifier(node) {
  return node?.type === AstNodeType.Identifier;
}

export function isImportDeclaration(node) {
  return node?.type === AstNodeType.ImportDeclaration;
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

export function isTsImportEqualsDeclaration(node) {
  return node?.type === AstNodeType.TSImportEqualsDeclaration;
}

export function isTsInterfaceDeclaration(node) {
  return node?.type === AstNodeType.TSInterfaceDeclaration;
}

export function isTsModuleDeclaration(node) {
  return node?.type === AstNodeType.TSModuleDeclaration;
}

export function isTsTypeAliasDeclaration(node) {
  return node?.type === AstNodeType.TSTypeAliasDeclaration;
}

export function isVariableDeclarator(node) {
  return node?.type === AstNodeType.VariableDeclarator;
}
