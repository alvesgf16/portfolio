import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

import { pathBoundaryZonesFrom } from "./eslint/config/boundary-zones.mjs";
import { factoryConfig } from "./eslint/factory/config.mjs";
import oneExportPerModule from "./eslint/rules/one-export-per-module.mjs";

const importGroups = [
  ["^\\u0000"],
  ["^node:"],
  ["^@?\\w"],
  ["^@/content"],
  ["^@/components"],
  ["^@/app"],
  ["^@/lib"],
  ["^@/types"],
  ["^\\."],
  ["^.+\\.css$"],
];

const projectPlugin = {
  rules: { "one-export-per-module": oneExportPerModule },
};

// Next.js reads several named exports (metadata, config) from route files
const nextRouteFiles = [
  "src/app/**/{layout,page,template,default,loading,error,global-error,not-found,route}.{ts,tsx}",
  "src/app/**/{icon,apple-icon,opengraph-image,twitter-image}?(+([0-9])).{ts,tsx}",
];

// TODO: split these modules, which predate the one-export rule
const legacyMultiExportModules = [
  "src/content/page-ia/page-ia.ts",
  "src/lib/skill-logo.ts",
  "src/types/domain/skill-group.ts",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  ...factoryConfig({
    rootDir: import.meta.dirname,
    react: true,
    vitestPlugin: vitest,
  }),
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "simple-import-sort/imports": ["error", { groups: importGroups }],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "**/*.{spec,test,harness}.{ts,tsx}",
      "**/*.d.ts",
      ...nextRouteFiles,
      ...legacyMultiExportModules,
    ],
    plugins: { project: projectPlugin },
    rules: { "project/one-export-per-module": "error" },
  },
  // Layer and peer boundaries are checked on resolved file paths, so relative
  // and aliased imports are both covered at any folder depth
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: pathBoundaryZonesFrom(import.meta.dirname),
        },
      ],
    },
  },
]);

export default eslintConfig;
