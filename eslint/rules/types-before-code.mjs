// Clean Code Ch.5: type declarations live together right after the imports,
// before any constants or functions. Imports and directives such as
// "use client" are neutral and may appear wherever they already are.

const TYPE_DECLARATION_TYPES = new Set([
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
]);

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

export default typesBeforeCode;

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
    statement.type === "ImportDeclaration" ||
    (statement.type === "ExpressionStatement" &&
      statement.directive !== undefined)
  );
}

function typeDeclarationOf(statement) {
  const declaration =
    statement.type === "ExportNamedDeclaration"
      ? statement.declaration
      : statement;

  return TYPE_DECLARATION_TYPES.has(declaration?.type)
    ? declaration
    : undefined;
}

function reportMisplaced(context, declaration) {
  context.report({
    node: declaration,
    messageId: "misplacedType",
    data: { name: declaration.id.name },
  });
}
