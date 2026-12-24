import {
  isExportAllDeclaration,
  isExportDefaultDeclaration,
  isExportNamedDeclaration,
  isTsInterfaceDeclaration,
  isTsModuleDeclaration,
  isTsTypeAliasDeclaration,
} from "../factory/lib/ast-node-type.mjs";

const oneExportPerModule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Allow one runtime export per module, or any number of type exports with nothing else.",
    },
    schema: [],
    messages: {
      extraRuntimeExport:
        'Move "{{name}}" to its own module; a module exports at most one runtime binding.',
      typeBesideRuntime:
        'Move type "{{name}}" to a types-only module; a module with a runtime export exports nothing else.',
    },
  },
  create(context) {
    return {
      Program: (program) => reportMixedExports(context, program),
    };
  },
};

function reportMixedExports(context, program) {
  const localTypeNames = typeNamesDeclaredIn(program);
  const toExports = (statement) => exportsOf(statement, localTypeNames);
  const moduleExports = program.body.flatMap(toExports);
  const runtimeExports = moduleExports.filter((entry) => !entry.isType);

  const reportAs = (messageId) => (entry) =>
    context.report({ node: entry.node, messageId, data: { name: entry.name } });

  if (runtimeExports.length > 0) {
    runtimeExports.slice(1).forEach(reportAs("extraRuntimeExport"));
    moduleExports
      .filter((entry) => entry.isType)
      .forEach(reportAs("typeBesideRuntime"));
  }
}

function typeNamesDeclaredIn(program) {
  const toDeclaration = (statement) =>
    isExportNamedDeclaration(statement) ? statement.declaration : statement;

  return new Set(
    program.body
      .map(toDeclaration)
      .filter(isTypeDeclaration)
      .map((declaration) => declaration.id.name),
  );
}

function exportsOf(statement, localTypeNames) {
  if (isExportNamedDeclaration(statement)) {
    return namedExportsOf(statement, localTypeNames);
  }

  if (isExportDefaultDeclaration(statement)) {
    return [{ node: statement, name: "default", isType: false }];
  }

  return isExportAllDeclaration(statement) ? [starExportOf(statement)] : [];
}

function namedExportsOf(statement, localTypeNames) {
  if (statement.declaration) {
    return declarationExportsOf(statement.declaration);
  }

  const toExport = (specifier) =>
    specifierExportOf(statement, specifier, localTypeNames);

  return statement.specifiers.map(toExport);
}

function declarationExportsOf(declaration) {
  const toExport = (node) => ({
    node,
    name: node.id.name ?? "destructured binding",
    isType: isTypeDeclaration(declaration),
  });

  return (declaration.declarations ?? [declaration]).map(toExport);
}

function specifierExportOf(statement, specifier, localTypeNames) {
  const isLocalType =
    !statement.source && localTypeNames.has(specifier.local.name);

  return {
    node: specifier,
    name: specifier.exported.name,
    isType:
      statement.exportKind === "type" ||
      specifier.exportKind === "type" ||
      isLocalType,
  };
}

function starExportOf(statement) {
  return {
    node: statement,
    name: statement.exported?.name ?? "*",
    isType: statement.exportKind === "type",
  };
}

function isTypeDeclaration(node) {
  return (
    isTsTypeAliasDeclaration(node) ||
    isTsInterfaceDeclaration(node) ||
    isTsModuleDeclaration(node)
  );
}

export default oneExportPerModule;
