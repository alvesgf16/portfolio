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

  if (isNotFound(firstCodeIndex)) {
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
    isAmbientDeclaration(statement) ||
    isDirective(statement)
  );
}

function isImport(statement) {
  return (
    isImportDeclaration(statement) || isTsImportEqualsDeclaration(statement)
  );
}

function isTypeOnlyReexport(statement) {
  return (
    isTypeOnlyStarReexport(statement) || isTypeOnlyNamedReexport(statement)
  );
}

function isTypeOnlyStarReexport(statement) {
  return isExportAllDeclaration(statement) && isTypeOnlyExport(statement);
}

function isTypeOnlyExport(statement) {
  return statement.exportKind === "type";
}

function isTypeOnlyNamedReexport(statement) {
  return (
    isExportNamedDeclaration(statement) &&
    isTypeOnlyExport(statement) &&
    statement.declaration == null
  );
}

function isAmbientDeclaration(statement) {
  return statement.declare === true && !isTsModuleDeclaration(statement);
}

function isDirective(statement) {
  return isExpressionStatement(statement) && statement.directive !== undefined;
}

function isNotFound(index) {
  return index === -1;
}

function typeDeclarationOf(statement) {
  const declaration = unwrapExportedDeclaration(statement);

  return isTypeDeclaration(declaration) ? declaration : undefined;
}

function unwrapExportedDeclaration(statement) {
  return isExportDeclaration(statement)
    ? (statement.declaration ?? undefined)
    : statement;
}

function isExportDeclaration(statement) {
  return (
    isExportNamedDeclaration(statement) || isExportDefaultDeclaration(statement)
  );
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
