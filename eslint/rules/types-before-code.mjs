// Clean Code Ch.5: type declarations live together right after the imports,
// before any constants or functions. Imports, directives, type-only re-exports,
// and ambient `declare` bindings are neutral. Module augmentations count as
// types. Declaration files (`.d.ts`) are out of scope for this rule.

import {
  isExportAllDeclaration,
  isExportDefaultDeclaration,
  isExportNamedDeclaration,
  isExpressionStatement,
  isImportDeclaration,
  isLiteralString,
  isTsImportEqualsDeclaration,
  isTsInterfaceDeclaration,
  isTsModuleDeclaration,
  isTsTypeAliasDeclaration,
} from "../lib/ast-node-type.mjs";

const typesBeforeCode = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require type declarations to precede other top-level code in a module.",
    },
    schema: [],
    messages: {
      misplacedType:
        'Type "{{name}}" comes after other code. Move it up with the other types, right after the imports.',
    },
  },
  create(context) {
    return {
      Program: (program) => reportMisplacedTypes(context, program),
    };
  },
};

function reportMisplacedTypes(context, program) {
  const isNonNeutral = (statement) => !isNeutral(statement);
  const hasNoTypeDeclaration = (statement) =>
    typeDeclarationOf(statement) === undefined;

  const statements = program.body.filter(isNonNeutral);

  const firstCodeIndex = statements.findIndex(hasNoTypeDeclaration);

  if (firstCodeIndex === -1) {
    return;
  }

  const toTypeDeclaration = (statement) => typeDeclarationOf(statement);
  const isDefined = (declaration) => declaration !== undefined;
  const reportMisplacedDeclaration = (declaration) =>
    reportMisplaced(context, declaration);

  statements
    .slice(firstCodeIndex)
    .map(toTypeDeclaration)
    .filter(isDefined)
    .forEach(reportMisplacedDeclaration);
}

function isNeutral(statement) {
  return (
    isImport(statement) ||
    isTypeOnlyReexport(statement) ||
    isAmbientBinding(statement) ||
    isDirective(statement)
  );
}

function isImport(statement) {
  return (
    isImportDeclaration(statement) || isTsImportEqualsDeclaration(statement)
  );
}

function isTypeOnlyReexport(statement) {
  return isExportAllDeclaration(statement)
    ? statement.exportKind === "type"
    : isExportNamedDeclaration(statement) &&
        statement.exportKind === "type" &&
        statement.declaration == null;
}

function isAmbientBinding(statement) {
  return statement.declare === true && !isTsModuleDeclaration(statement);
}

function isDirective(statement) {
  return isExpressionStatement(statement) && statement.directive !== undefined;
}

function typeDeclarationOf(statement) {
  const declaration = unwrapExportedDeclaration(statement);

  return isTypeDeclaration(declaration) ? declaration : undefined;
}

function unwrapExportedDeclaration(statement) {
  return isExportNamedDeclaration(statement) ||
    isExportDefaultDeclaration(statement)
    ? (statement.declaration ?? undefined)
    : statement;
}

function isTypeDeclaration(node) {
  return (
    isTsTypeAliasDeclaration(node) ||
    isTsInterfaceDeclaration(node) ||
    isTsModuleDeclaration(node)
  );
}

function reportMisplaced(context, declaration) {
  context.report({
    node: declaration,
    messageId: "misplacedType",
    data: { name: typeNameOf(declaration) },
  });
}

function typeNameOf(declaration) {
  const { id } = declaration;

  return isLiteralString(id) ? String(id.value) : (id?.name ?? "module");
}

export default typesBeforeCode;
