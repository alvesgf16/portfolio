import { moduleExports } from "./one-export/modules.mjs";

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
      unresolvedStarExport:
        'Use named exports for "{{name}}"; the re-exported module could not be resolved.',
    },
  },
  create(context) {
    return {
      Program: (program) => reportMixedExports(context, program),
    };
  },
};

function reportMixedExports(context, program) {
  const entries = moduleExports(program, context.filename);
  const runtimeExports = entries.filter((entry) => !entry.isType);

  const reportAs = (messageId) => (entry) =>
    context.report({ node: entry.node, messageId, data: { name: entry.name } });

  new Set(entries.unresolved).forEach((node) =>
    context.report({
      node,
      messageId: "unresolvedStarExport",
      data: { name: node.source.value },
    }),
  );

  if (runtimeExports.length > 0) {
    runtimeExports.slice(1).forEach(reportAs("extraRuntimeExport"));
    entries
      .filter((entry) => entry.isType)
      .forEach(reportAs("typeBesideRuntime"));
  }
}

export default oneExportPerModule;
