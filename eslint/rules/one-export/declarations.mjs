const bindingReaders = {
  Identifier: (node) => [node],
  ObjectPattern: (node) => node.properties.flatMap(propertyBindings),
  ArrayPattern: (node) => node.elements.flatMap(bindingsOf),
  AssignmentPattern: (node) => bindingsOf(node.left),
  RestElement: (node) => bindingsOf(node.argument),
};

const pureTypeDeclarations = new Set([
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
]);

export function nameOf(node) {
  return node?.name ?? node?.value;
}

function bindingsOf(pattern) {
  if (!pattern) {
    return [];
  }

  const readBindings = bindingReaders[pattern.type];

  return readBindings ? readBindings(pattern) : [];
}

function propertyBindings(property) {
  return property.type === "Property"
    ? bindingsOf(property.value)
    : bindingsOf(property);
}

export function declarationEntries(declaration, info) {
  const isType = isTypeDeclaration(declaration, info);

  if (declaration.type === "VariableDeclaration") {
    return declaration.declarations.flatMap((declarator) =>
      bindingsOf(declarator.id).map((binding) => ({
        node: declarator,
        name: binding.name,
        isType,
      })),
    );
  }

  return [
    {
      node: declaration,
      name: rootName(declaration.id),
      isType,
    },
  ];
}

function rootName(identifier) {
  return identifier?.type === "TSQualifiedName"
    ? rootName(identifier.left)
    : nameOf(identifier);
}

export function isTypeDeclaration(node, info) {
  if (pureTypeDeclarations.has(node.type)) {
    return true;
  }

  if (node.declare && !info.declarationFile) {
    return true;
  }

  if (node.type === "TSModuleDeclaration") {
    return isTypeNamespace(node, info);
  }

  return node.importKind === "type";
}

function isTypeNamespace(node, info) {
  const statements = node.body?.body ?? [];
  const namespaceInfo = { ...info, locals: new Map() };

  namespaceInfo.locals = localDeclarations(statements, namespaceInfo);

  return statements.every((statement) =>
    isErasedNamespaceStatement(statement, namespaceInfo),
  );
}

function isErasedNamespaceStatement(statement, info) {
  if (statement.type === "ExportNamedDeclaration") {
    return isErasedNamespaceExport(statement, info);
  }

  if (statement.type === "ImportDeclaration") {
    return true;
  }

  if (statement.type === "TSImportEqualsDeclaration") {
    return true;
  }

  return isKnownDeclaration(statement) && isTypeDeclaration(statement, info);
}

function isKnownDeclaration(node) {
  return (
    pureTypeDeclarations.has(node.type) ||
    node.declare === true ||
    node.type === "TSModuleDeclaration"
  );
}

function isErasedNamespaceExport(statement, info) {
  if (statement.declaration) {
    return isTypeDeclaration(statement.declaration, info);
  }

  if (statement.exportKind === "type") {
    return true;
  }

  return statement.specifiers.every(
    (specifier) =>
      specifier.exportKind === "type" ||
      info.locals.get(nameOf(specifier.local))?.isType === true,
  );
}

function unwrapDeclaration(statement) {
  if (
    statement.type === "ExportNamedDeclaration" ||
    statement.type === "ExportDefaultDeclaration"
  ) {
    return statement.declaration;
  }

  return statement;
}

export function localDeclarations(statements, info) {
  const entries = statements.flatMap((statement) =>
    localEntries(statement, info),
  );

  return new Map(mergeByName(entries).map((entry) => [entry.name, entry]));
}

function localEntries(statement, info) {
  if (statement.type === "ImportDeclaration") {
    return statement.specifiers.map((specifier) => ({
      node: specifier,
      name: specifier.local.name,
      isType:
        statement.importKind === "type" || specifier.importKind === "type",
      source: statement.source.value,
      imported: importedName(specifier),
    }));
  }

  const declaration = unwrapDeclaration(statement);

  return isLocalDeclaration(declaration)
    ? declarationEntries(declaration, info)
    : [];
}

function importedName(specifier) {
  if (specifier.type === "ImportDefaultSpecifier") {
    return "default";
  }

  if (specifier.type === "ImportNamespaceSpecifier") {
    return "*";
  }

  return nameOf(specifier.imported);
}

const localDeclarationTypes = new Set([
  "VariableDeclaration",
  "FunctionDeclaration",
  "TSDeclareFunction",
  "ClassDeclaration",
  "TSEnumDeclaration",
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
  "TSModuleDeclaration",
  "TSImportEqualsDeclaration",
]);

function isLocalDeclaration(declaration) {
  return Boolean(declaration && localDeclarationTypes.has(declaration.type));
}

export function mergeByName(entries) {
  const merged = new Map();

  for (const entry of entries) {
    const previous = merged.get(entry.name);

    merged.set(entry.name, preferredEntry(previous, entry));
  }

  return [...merged.values()];
}

function preferredEntry(previous, entry) {
  if (!previous) {
    return entry;
  }

  return previous.isType && !entry.isType ? entry : previous;
}
