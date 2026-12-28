// Shared ESTree / JSX / TS node-type predicates for local ESLint rules.

export const isAssignmentExpression = isNodeOfType("AssignmentExpression");
export const isAssignmentPattern = isNodeOfType("AssignmentPattern");
export const isBinaryExpression = isNodeOfType("BinaryExpression");
export const isBlockStatement = isNodeOfType("BlockStatement");
export const isCallExpression = isNodeOfType("CallExpression");
export const isExportAllDeclaration = isNodeOfType("ExportAllDeclaration");
export const isExportDefaultDeclaration = isNodeOfType(
  "ExportDefaultDeclaration",
);
export const isExportNamedDeclaration = isNodeOfType("ExportNamedDeclaration");
export const isExpressionStatement = isNodeOfType("ExpressionStatement");
export const isIdentifier = isNodeOfType("Identifier");
export const isIfStatement = isNodeOfType("IfStatement");
export const isImportDeclaration = isNodeOfType("ImportDeclaration");
export const isJsxIdentifier = isNodeOfType("JSXIdentifier");
export const isJsxMemberExpression = isNodeOfType("JSXMemberExpression");
export const isJsxNamespacedName = isNodeOfType("JSXNamespacedName");
export const isMemberExpression = isNodeOfType("MemberExpression");
export const isMethodDefinition = isNodeOfType("MethodDefinition");
export const isPrivateIdentifier = isNodeOfType("PrivateIdentifier");
export const isProperty = isNodeOfType("Property");
export const isPropertyDefinition = isNodeOfType("PropertyDefinition");
export const isTsImportEqualsDeclaration = isNodeOfType(
  "TSImportEqualsDeclaration",
);
export const isTsInterfaceDeclaration = isNodeOfType("TSInterfaceDeclaration");
export const isTsModuleDeclaration = isNodeOfType("TSModuleDeclaration");
export const isTemplateLiteral = isNodeOfType("TemplateLiteral");
export const isTsTypeAliasDeclaration = isNodeOfType("TSTypeAliasDeclaration");
export const isVariableDeclarator = isNodeOfType("VariableDeclarator");

export function isLiteralString(node) {
  return node?.type === "Literal" && typeof node.value === "string";
}

function isNodeOfType(type) {
  return (node) => node?.type === type;
}
