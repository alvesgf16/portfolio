import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import typescript from "typescript";

const requireFromFactory = createRequire(import.meta.url);

// TypeScript modules outside every project still get typed linting, at any
// directory depth, without overriding the project of included modules.
export const configModuleParser = {
  meta: { name: "factory/config-module-parser" },
  parseForESLint(code, options) {
    const parser = resolveTypescriptParser();

    try {
      return parser.parseForESLint(code, options);
    } catch (error) {
      if (!isOutsideProjectError(error)) {
        throw error;
      }

      return parseOutsideProject({ parser, code, options });
    }
  },
};

function resolveTypescriptParser() {
  const direct = resolvedModule(requireFromFactory, "typescript-eslint");

  if (direct) {
    return requireFromFactory(direct).parser;
  }

  const next = resolvedModule(requireFromFactory, "eslint-config-next");
  const nextParser = next ? resolveNextParser(createRequire(next)) : undefined;

  return nextParser ?? requireFromFactory("@typescript-eslint/parser");
}

// Next 15 depends on the parser directly; Next 16 depends on typescript-eslint.
// Returns undefined when eslint-config-next provides neither package.
function resolveNextParser(loader) {
  const aggregate = resolvedModule(loader, "typescript-eslint");

  if (aggregate) {
    return loader(aggregate).parser;
  }

  const parser = resolvedModule(loader, "@typescript-eslint/parser");

  return parser ? loader(parser) : undefined;
}

// Returns undefined when the package is not installed for this repo
function resolvedModule(loader, name) {
  try {
    return loader.resolve(name);
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND") {
      return undefined;
    }

    throw error;
  }
}

function isOutsideProjectError(error) {
  return (
    error instanceof Error &&
    error.message.includes("was not found by the project service")
  );
}

function parseOutsideProject({ parser, code, options }) {
  const filePath = path.resolve(options.filePath);
  const { options: compilerOptions, fileNames } = projectOf(
    options.tsconfigRootDir,
  );
  const host = hostFor({ filePath, code, compilerOptions });
  // Project root files supply global declarations that the module may use
  const program = typescript.createProgram(
    [filePath, ...fileNames],
    compilerOptions,
    host,
  );

  return parser.parseForESLint(code, {
    ...options,
    projectService: false,
    project: false,
    programs: [program],
  });
}

function projectOf(rootDir = process.cwd()) {
  const configPath = path.join(rootDir, "tsconfig.json");

  if (!existsSync(configPath)) {
    return { options: {}, fileNames: [] };
  }

  const parsed = typescript.getParsedCommandLineOfConfigFile(
    configPath,
    {},
    { ...typescript.sys, onUnRecoverableConfigFileDiagnostic: failConfigRead },
  );

  return parsed ?? { options: {}, fileNames: [] };
}

function failConfigRead(diagnostic) {
  throw new Error(
    `Cannot read TypeScript configuration: ${typescript.flattenDiagnosticMessageText(diagnostic.messageText, "\n")}`,
  );
}

function scriptKindOf(filePath) {
  return filePath.endsWith(".tsx")
    ? typescript.ScriptKind.TSX
    : typescript.ScriptKind.TS;
}

function hostFor({ filePath, code, compilerOptions }) {
  const host = typescript.createCompilerHost(compilerOptions);
  const readSourceFile = host.getSourceFile.bind(host);
  const canonical = (name) => host.getCanonicalFileName(path.resolve(name));
  const target = canonical(filePath);

  host.getSourceFile = (name, languageVersion, ...remaining) =>
    canonical(name) === target
      ? typescript.createSourceFile(
          name,
          code,
          languageVersion,
          true,
          scriptKindOf(name),
        )
      : readSourceFile(name, languageVersion, ...remaining);

  return host;
}
