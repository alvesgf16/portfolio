// Managed by software-factory. Edit the factory adapter, then run `factory apply`.
// Compose after a base config that registers the @typescript-eslint plugin and
// parser (e.g. typescript-eslint recommended or eslint-config-next/typescript).

import stylistic from "@stylistic/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import unicorn from "eslint-plugin-unicorn";

import noIndexKeys from "./rules/no-index-keys.mjs";
import noMixedJsxElements from "./rules/no-mixed-jsx-elements/index.mjs";
import typesBeforeCode from "./rules/types-before-code.mjs";

const factoryPlugin = {
  rules: {
    "no-index-keys": noIndexKeys,
    "no-mixed-jsx-elements": noMixedJsxElements,
    "types-before-code": typesBeforeCode,
  },
};

const shippedModuleGlobs = ["eslint/**/*.mjs", ".github/scripts/**/*.mjs"];
// Plain-JS modules the factory ships are cohesive by design (lint rules,
// workflow scripts), so the file size gate does not apply to them.
const defaultFileSizeWaivers = [
  "eslint/**/*.mjs",
  "**/.github/scripts/**/*.mjs",
];
const testFileGlobs = ["**/*.{spec,test,harness}.{ts,tsx}"];
const testCodeGlobs = ["**/*.{spec,test,harness}.{js,jsx,mjs,ts,tsx}"];
const testCallees = "/^(describe|suite|it|test|bench)$/";
const lintedLineCount = { skipBlankLines: true, skipComments: true };

// Blank line between statement kinds; density within a kind (last match wins)
const paddingLineBetweenStatements = [
  "error",
  { blankLine: "always", prev: "*", next: "*" },
  { blankLine: "any", prev: "directive", next: "directive" },
  { blankLine: "any", prev: "import", next: "import" },
  { blankLine: "any", prev: "expression", next: "expression" },
  { blankLine: "any", prev: "export", next: "export" },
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

const sharedRules = {
  "id-length": ["error", { min: 2, exceptions: ["_", "i", "j", "k"] }],
  "id-denylist": ["error", "temp", "tmp", "foo", "bar", "baz", "obj", "arr"],
  complexity: ["error", 5],
  "max-depth": ["error", 2],
  "max-params": ["error", 3],
  "max-lines-per-function": ["error", { max: 20, ...lintedLineCount }],
  "no-warning-comments": [
    "error",
    { terms: ["fixme", "xxx", "hack"], location: "start" },
  ],
  "@stylistic/padding-line-between-statements": paddingLineBetweenStatements,
  // File size gate; waived only for `fileSizeWaivers` (see factoryConfig)
  "max-lines": ["error", { max: 100, ...lintedLineCount }],
  "no-nested-ternary": "error",
  "no-useless-return": "error",
  "unicorn/no-lonely-if": "error",
  "unicorn/no-negated-condition": "error",
  "unicorn/prefer-array-find": "error",
  "unicorn/prefer-includes": "error",
};

const camelCaseWithLeadingUnderscore = {
  format: ["camelCase"],
  leadingUnderscore: "allow",
  trailingUnderscore: "forbid",
};

const namingConvention = [
  "error",
  { selector: "default", ...camelCaseWithLeadingUnderscore },
  {
    ...camelCaseWithLeadingUnderscore,
    selector: "variable",
    format: ["camelCase", "UPPER_CASE", "PascalCase"],
  },
  { selector: "parameter", ...camelCaseWithLeadingUnderscore },
  {
    ...camelCaseWithLeadingUnderscore,
    selector: "property",
    format: ["camelCase", "UPPER_CASE"],
  },
  {
    selector: "objectLiteralProperty",
    modifiers: ["requiresQuotes"],
    format: null,
  },
  {
    ...camelCaseWithLeadingUnderscore,
    selector: "function",
    format: ["camelCase", "PascalCase"],
  },
  { selector: "method", ...camelCaseWithLeadingUnderscore },
  { selector: "typeLike", format: ["PascalCase"] },
  {
    selector: "interface",
    format: ["PascalCase"],
    custom: { regex: "^I[A-Z]", match: false },
  },
  { selector: "enumMember", format: ["PascalCase", "UPPER_CASE"] },
  { selector: "import", format: ["camelCase", "PascalCase", "UPPER_CASE"] },
];

const inlineParameterObjectType = {
  message: "Extract this parameter object type to a named type or interface.",
};

const parameterObjectTypeRestrictions = [
  {
    ...inlineParameterObjectType,
    selector:
      ':function > Identifier[typeAnnotation.typeAnnotation.type="TSTypeLiteral"]',
  },
  {
    ...inlineParameterObjectType,
    selector:
      ':function > ObjectPattern[typeAnnotation.typeAnnotation.type="TSTypeLiteral"]',
  },
];

const testCodeRestrictions = [
  {
    selector: `MemberExpression[property.name=/^(each|for)$/]:matches([object.name=${testCallees}], [object.object.name=${testCallees}])`,
    message:
      "Write each case as its own named test instead of a parameterized .each / .for table.",
  },
  {
    selector: ":matches(ForStatement, ForInStatement, ForOfStatement)",
    message:
      "Avoid loops in test code; use array methods with named callbacks or separate tests.",
  },
];

const typescriptRules = {
  "simple-import-sort/imports": "error",
  // Off: simple-import-sort strips blank lines inside export chunks and
  // fights the padding between consecutive exports
  "simple-import-sort/exports": "off",
  ...sharedRules,
  "@typescript-eslint/naming-convention": namingConvention,
  "no-restricted-syntax": ["error", ...parameterObjectTypeRestrictions],
  "no-empty": "error",
  "no-throw-literal": "error",
  "prefer-promise-reject-errors": "error",
  "@typescript-eslint/only-throw-error": "error",
  "@typescript-eslint/await-thenable": "error",
  "@typescript-eslint/require-await": "error",
  "max-classes-per-file": ["error", 1],
  "unicorn/no-useless-fallback-in-spread": "error",
  "unicorn/no-useless-length-check": "error",
  "unicorn/no-useless-spread": "error",
};

const testFileSizeOffs = {
  complexity: "off",
  "max-depth": "off",
  "max-params": "off",
  "max-lines-per-function": "off",
  "max-lines": "off",
  "max-classes-per-file": "off",
};

export function factoryConfig(options) {
  const {
    rootDir,
    react = false,
    vitestPlugin,
    javascriptModules = shippedModuleGlobs,
    fileSizeWaivers = defaultFileSizeWaivers,
  } = options;

  return [
    typescriptBlock(rootDir),
    ...(react ? reactBlocks() : []),
    ...testFileBlocks(vitestPlugin),
    productionCodeBlock(),
    typesBeforeCodeBlock(),
    javascriptModulesBlock(javascriptModules),
    fileSizeWaiverBlock(fileSizeWaivers),
    eslintConfigPrettier,
    paddingAfterPrettierBlock(),
  ];
}

function typescriptBlock(rootDir) {
  return {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: rootDir },
    },
    plugins: {
      "@stylistic": stylistic,
      unicorn,
      "simple-import-sort": simpleImportSort,
    },
    rules: typescriptRules,
  };
}

function reactBlocks() {
  return [
    {
      files: ["**/*.tsx"],
      rules: {
        "max-lines-per-function": ["error", { max: 60, ...lintedLineCount }],
        complexity: ["error", 8],
      },
    },
    {
      files: ["**/*.{jsx,tsx}"],
      ignores: testFileGlobs,
      plugins: { factory: factoryPlugin },
      rules: {
        "factory/no-mixed-jsx-elements": "error",
        "factory/no-index-keys": "error",
      },
    },
  ];
}

function testFileBlocks(vitestPlugin) {
  const sizeOffsBlock = {
    files: [...testFileGlobs, "eslint/**/*.spec.mjs"],
    rules: testFileSizeOffs,
  };

  const restrictionsBlock = {
    files: testCodeGlobs,
    rules: {
      "no-restricted-syntax": [
        "error",
        ...parameterObjectTypeRestrictions,
        ...testCodeRestrictions,
      ],
    },
  };

  return vitestPlugin
    ? [sizeOffsBlock, restrictionsBlock, vitestBlock(vitestPlugin)]
    : [sizeOffsBlock, restrictionsBlock];
}

function productionCodeBlock() {
  return {
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    ignores: testCodeGlobs,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/*.harness", "**/*.harness.*"],
              message: "Production code must not import test harnesses.",
            },
          ],
        },
      ],
    },
  };
}

function vitestBlock(vitestPlugin) {
  return {
    files: testFileGlobs,
    plugins: { vitest: vitestPlugin },
    rules: { ...vitestPlugin.configs.recommended.rules },
  };
}

function typesBeforeCodeBlock() {
  return {
    files: ["**/*.{ts,tsx}"],
    ignores: ["**/*.d.ts"],
    plugins: { factory: factoryPlugin },
    rules: { "factory/types-before-code": "error" },
  };
}

// Plain-JS modules (by default the lint rules and workflow scripts the factory
// ships) get the shared rules
function javascriptModulesBlock(javascriptModules) {
  return {
    files: javascriptModules,
    ignores: ["**/*.spec.mjs", "**/*.harness.mjs"],
    plugins: { "@stylistic": stylistic, unicorn },
    rules: sharedRules,
  };
}

// The only place the file size gate is waived; the function-level gates
// still apply to waived files
function fileSizeWaiverBlock(fileSizeWaivers) {
  return { files: fileSizeWaivers, rules: { "max-lines": "off" } };
}

// eslint-config-prettier turns padding off; the final config must re-enable it
function paddingAfterPrettierBlock() {
  return {
    plugins: { "@stylistic": stylistic },
    rules: {
      "@stylistic/padding-line-between-statements":
        paddingLineBetweenStatements,
    },
  };
}
