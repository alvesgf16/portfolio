import fs from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";

import tsParser from "@typescript-eslint/parser";
import ts from "typescript";

import {
  declarationEntries,
  isTypeDeclaration,
  localDeclarations,
  mergeByName,
  nameOf,
} from "./declarations.mjs";
import {
  compilerOptions as defaultCompilerOptions,
  typescriptExports,
} from "./typescript-exports.mjs";

const projectRoot = path.resolve(import.meta.dirname, "../../..");

const compilerOptions = {
  ...defaultCompilerOptions,
  paths: { "@/*": [path.join(projectRoot, "src", "*")] },
};

export function moduleExports(program, filename) {
  const session = { cache: new Map(), active: new Set() };
  const resolved = path.resolve(filename);

  session.active.add(resolved);

  return analyzeProgram(program, { filename: resolved, session });
}

function analyzeProgram(program, location) {
  const info = {
    ...location,
    declarationFile: /\.d\.[cm]?ts$/.test(location.filename),
    unresolved: [],
  };

  info.locals = localDeclarations(program.body, info);

  const entries = program.body.flatMap((statement) => {
    const readExports = exportReaders[statement.type];

    return readExports ? readExports(statement, info) : [];
  });

  const merged = mergeByName(entries);

  merged.unresolved = info.unresolved;

  return merged;
}

function namedExports(statement, info) {
  if (statement.declaration) {
    return declarationEntries(statement.declaration, info);
  }

  return statement.specifiers.map((specifier) =>
    specifierExport(statement, specifier, info),
  );
}

function specifierExport(statement, specifier, info) {
  const localName = nameOf(specifier.local);
  const explicitType =
    statement.exportKind === "type" || specifier.exportKind === "type";

  return {
    node: specifier,
    name: nameOf(specifier.exported),
    isType:
      explicitType ||
      (statement.source
        ? isRemoteType(statement.source.value, localName, info)
        : isLocalType(localName, info)),
  };
}

function isLocalType(name, info) {
  const local = info.locals.get(name);

  if (!local) {
    return false;
  }

  if (local.source && !local.isType) {
    return isRemoteType(local.source, local.imported, info);
  }

  return local.isType;
}

function isRemoteType(source, name, info) {
  const target = loadModule(source, info);

  if (!target) {
    return false;
  }

  return target.find((entry) => entry.name === name)?.isType ?? false;
}

function defaultExport(statement, info) {
  const declaration = statement.declaration;

  return [
    {
      node: statement,
      name: "default",
      isType:
        declaration.type === "Identifier"
          ? isLocalType(declaration.name, info)
          : isTypeDeclaration(declaration, info),
    },
  ];
}

function starExport(statement, info) {
  if (statement.exported || statement.exportKind === "type") {
    return [
      {
        node: statement,
        name: nameOf(statement.exported) ?? "*",
        isType: statement.exportKind === "type",
      },
    ];
  }

  const target = loadModule(statement.source.value, info);

  return forwardedExports(statement, target, info);
}

function forwardedExports(statement, target, info) {
  if (isUnresolved(target)) {
    info.unresolved.push(statement);
  }

  return (target ?? [])
    .filter((entry) => entry.name !== "default")
    .map((entry) => ({
      node: statement,
      name: entry.name,
      isType: entry.isType,
    }));
}

function isUnresolved(target) {
  return !target || Boolean(target.unresolved?.length);
}

function exportAssignment(statement, info) {
  const expression = statement.expression;

  return [
    {
      node: statement,
      name: "export=",
      isType:
        expression.type === "Identifier" && isLocalType(expression.name, info),
    },
  ];
}

const exportReaders = {
  ExportNamedDeclaration: namedExports,
  ExportDefaultDeclaration: defaultExport,
  ExportAllDeclaration: starExport,
  TSExportAssignment: exportAssignment,
};

function loadModule(source, info) {
  if (isBuiltin(source)) {
    return builtinExports(source);
  }

  const filename = resolveModule(source, info.filename);

  if (!filename) {
    return undefined;
  }

  return readModule(filename, info.session);
}

function isBuiltin(source) {
  return builtinModules.includes(source) || source.startsWith("node:");
}

function builtinExports(source) {
  const builtin = process.getBuiltinModule(source);

  if (!builtin) {
    return undefined;
  }

  return Object.keys(builtin).map((name) => ({ name, isType: false }));
}

function resolveModule(source, filename) {
  return ts.resolveModuleName(source, filename, compilerOptions, ts.sys)
    .resolvedModule?.resolvedFileName;
}

function readModule(filename, session) {
  const resolved = path.resolve(filename);

  if (session.active.has(resolved)) {
    return [];
  }

  if (session.cache.has(resolved)) {
    return session.cache.get(resolved);
  }

  session.active.add(resolved);

  try {
    const entries = readModuleContents(resolved, session);

    session.cache.set(resolved, entries);

    return entries;
  } finally {
    session.active.delete(resolved);
  }
}

function readModuleContents(filename, session) {
  if (filename.endsWith(".json")) {
    return Object.keys(JSON.parse(fs.readFileSync(filename, "utf8"))).map(
      (name) => ({ name, isType: false }),
    );
  }

  try {
    const program = tsParser.parse(fs.readFileSync(filename, "utf8"), {
      jsx: /\.[jt]sx$/.test(filename) || /\.js$/.test(filename),
      sourceType: "module",
    });

    return needsTypeScriptAnalysis(program, filename)
      ? typescriptExports(filename, compilerOptions)
      : analyzeProgram(program, { filename, session });
  } catch (error) {
    throw new Error(`Unable to inspect re-exported module ${filename}`, {
      cause: error,
    });
  }
}

function needsTypeScriptAnalysis(program, filename) {
  return /\.c[jt]s$/.test(filename) || program.body.some(isCommonJsExport);
}

function isCommonJsExport(statement) {
  if (statement.type === "TSExportAssignment") {
    return true;
  }

  const assignment = statement.expression;

  return (
    assignment?.type === "AssignmentExpression" &&
    isCommonJsTarget(assignment.left)
  );
}

function isCommonJsTarget(node) {
  if (node.type !== "MemberExpression") {
    return false;
  }

  return (
    node.object.name === "exports" ||
    node.object.name === "module" ||
    isCommonJsTarget(node.object)
  );
}
