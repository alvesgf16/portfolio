import stylistic from "@stylistic/eslint-plugin";
import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import unicorn from "eslint-plugin-unicorn";

import { pathBoundaryZonesFrom } from "./eslint/config/boundary-zones.mjs";
import noMixedJsxElements from "./eslint/rules/no-mixed-jsx-elements/index.mjs";
import typesBeforeCode from "./eslint/rules/types-before-code.mjs";

const localPlugin = {
  rules: {
    "no-mixed-jsx-elements": noMixedJsxElements,
    "types-before-code": typesBeforeCode,
  },
};

const testFileGlobs = ["src/**/*.{spec,test,harness}.{ts,tsx}"];
const specAndHarnessGlobs = ["**/*.{spec,test,harness}.{ts,tsx}"];

const lintedLineCount = { skipBlankLines: true, skipComments: true };

// Clean Code Ch.5: blank between concepts; density within a thought (last match wins)
const paddingLineBetweenStatements = [
  "error",
  { blankLine: "always", prev: "*", next: "return" },
  { blankLine: "always", prev: "directive", next: "*" },
  { blankLine: "always", prev: "import", next: "*" },
  { blankLine: "always", prev: ["const", "let", "var"], next: "*" },
  { blankLine: "always", prev: "block-like", next: "*" },
  {
    blankLine: "always",
    prev: "*",
    next: ["function", "class", "type", "interface", "enum", "export"],
  },
  {
    blankLine: "always",
    prev: ["function", "class", "type", "interface", "enum", "export"],
    next: "*",
  },
  { blankLine: "any", prev: "directive", next: "directive" },
  { blankLine: "any", prev: "import", next: "import" },
  {
    blankLine: "any",
    prev: ["const", "let", "var"],
    next: ["const", "let", "var"],
  },
  {
    blankLine: "any",
    prev: ["type", "interface", "enum"],
    next: ["type", "interface", "enum"],
  },
];

// Clean Code rules shared by TypeScript sources and lint rule helpers
const sharedCleanCodeRules = {
  // Ch.2: Meaningful Names
  "id-length": ["error", { min: 2, exceptions: ["_", "i", "j", "k"] }],
  "id-denylist": ["error", "temp", "tmp", "foo", "bar", "baz", "obj", "arr"],
  // Ch.3: Functions — book metrics (strict on logic modules)
  complexity: ["error", 5],
  "max-depth": ["error", 2],
  "max-params": ["error", 3],
  "max-lines-per-function": ["error", { max: 20, ...lintedLineCount }],
  // Ch.4: Comments — allow TODO; ban stale/urgent markers
  "no-warning-comments": [
    "error",
    { terms: ["fixme", "xxx", "hack"], location: "start" },
  ],
  // Ch.5: Formatting — vertical openness between statement kinds
  "@stylistic/padding-line-between-statements": paddingLineBetweenStatements,
  // Ch.10: Classes
  "max-lines": ["error", { max: 100, ...lintedLineCount }],
  // Ch.17: Smells — MIT unicorn + core (not LGPL sonarjs)
  "no-nested-ternary": "error",
  "no-useless-return": "error",
  "unicorn/no-lonely-if": "error",
  "unicorn/no-negated-condition": "error",
  "unicorn/prefer-array-find": "error",
  "unicorn/prefer-includes": "error",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@stylistic": stylistic,
      unicorn,
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      // Clean Code Ch.5: Import order blocks
      "simple-import-sort/imports": [
        "error",
        {
          groups: [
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
          ],
        },
      ],
      // Off: simple-import-sort strips blank lines inside export chunks and
      // fights Ch.5 padding between consecutive exports
      "simple-import-sort/exports": "off",
      ...sharedCleanCodeRules,
      // Clean Code Ch.2: Meaningful Names
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "default",
          format: ["camelCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "variable",
          format: ["camelCase", "UPPER_CASE", "PascalCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "parameter",
          format: ["camelCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "property",
          format: ["camelCase", "UPPER_CASE"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "objectLiteralProperty",
          modifiers: ["requiresQuotes"],
          format: null,
        },
        {
          selector: "function",
          format: ["camelCase", "PascalCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "method",
          format: ["camelCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "forbid",
        },
        {
          selector: "typeLike",
          format: ["PascalCase"],
        },
        {
          selector: "interface",
          format: ["PascalCase"],
          custom: {
            regex: "^I[A-Z]",
            match: false,
          },
        },
        {
          selector: "enumMember",
          format: ["PascalCase", "UPPER_CASE"],
        },
        {
          selector: "import",
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
        },
      ],
      // Clean Code Ch.3: Functions — named parameter object types
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ':function > Identifier[typeAnnotation.typeAnnotation.type="TSTypeLiteral"]',
          message:
            "Extract this parameter object type to a named type or interface.",
        },
        {
          selector:
            ':function > ObjectPattern[typeAnnotation.typeAnnotation.type="TSTypeLiteral"]',
          message:
            "Extract this parameter object type to a named type or interface.",
        },
      ],
      // Clean Code Ch.7 + Ch.13: Error Handling / async
      "no-empty": "error",
      "no-throw-literal": "error",
      "prefer-promise-reject-errors": "error",
      "@typescript-eslint/only-throw-error": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/require-await": "error",
      // Clean Code Ch.10: Classes
      "max-classes-per-file": ["error", 1],
      // Clean Code Ch.17: Smells — extra unicorn rules for TypeScript sources
      "unicorn/no-useless-fallback-in-spread": "error",
      "unicorn/no-useless-length-check": "error",
      "unicorn/no-useless-spread": "error",
    },
  },
  // Clean Code Ch.3 exception-candidate: React/Next section JSX
  {
    files: ["**/*.tsx"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 8],
    },
  },
  // Clean Code Ch.9: dual-standard size offs when specs appear
  {
    files: [...specAndHarnessGlobs, "eslint/**/*.spec.mjs"],
    rules: {
      complexity: "off",
      "max-depth": "off",
      "max-params": "off",
      "max-lines-per-function": "off",
      "max-lines": "off",
      "max-classes-per-file": "off",
    },
  },
  // Vitest runner rules for spec, test, and harness files
  {
    files: specAndHarnessGlobs,
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
    },
  },
  // Clean Code Ch.8/11: layer and peer boundaries are checked on resolved file
  // paths, so relative and aliased imports are both covered at any folder depth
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

  // Clean Code Ch.6/11: a component renders native HTML or custom components, not both
  {
    files: ["src/app/**/*.{js,jsx,tsx}", "src/components/**/*.{js,jsx,tsx}"],
    ignores: testFileGlobs,
    plugins: { local: localPlugin },
    rules: {
      "local/no-mixed-jsx-elements": "error",
    },
  },

  // Clean Code Ch.5: type declarations follow the imports, before other code
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["**/*.d.ts"],
    plugins: { local: localPlugin },
    rules: {
      "local/types-before-code": "error",
    },
  },

  // Clean Code Ch.3/17: lint rule helpers follow .ts metrics; Ch.10 max-lines
  // waived so cohesive rule modules aren't split only to satisfy the line cap
  {
    files: ["eslint/**/*.mjs"],
    ignores: ["eslint/**/*.spec.mjs"],
    plugins: {
      "@stylistic": stylistic,
      unicorn,
    },
    rules: {
      ...sharedCleanCodeRules,
      "max-lines": "off",
    },
  },

  // Clean Code Ch.5: Prettier wins style conflicts — keep last
  eslintConfigPrettier,
]);

export default eslintConfig;
