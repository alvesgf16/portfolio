import tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import typesBeforeCode from "./types-before-code.mjs";

const linterConfig = {
  plugins: { local: { rules: { "types-before-code": typesBeforeCode } } },
  rules: { "local/types-before-code": "error" },
  languageOptions: {
    parser: tsParser,
    ecmaVersion: "latest",
    sourceType: "module",
  },
};

const validPlacements = [
  ["types only", "type A = {};\ninterface B {}"],
  [
    "types right after imports",
    "import a from 'a';\ntype A = {};\nconst b = 1;",
  ],
  [
    "imports between types",
    "import a from 'a';\ntype A = {};\nimport b from 'b';\ninterface C {}",
  ],
  [
    "types after a use client directive",
    "'use client';\ntype A = {};\nconst b = 1;",
  ],
  ["exported types before code", "export type A = {};\nexport const b = 1;"],
  [
    "default-exported interface before code",
    "export default interface A {}\nconst b = 1;",
  ],
  [
    "import-equals before types",
    "import A = Require.A;\ntype B = {};\nconst c = 1;",
  ],
  [
    "type-only named re-export before types",
    "export type { A } from 'a';\ntype B = {};\nconst c = 1;",
  ],
  [
    "type-only star re-export before types",
    "export type * from 'a';\ntype B = {};\nconst c = 1;",
  ],
  [
    "ambient binding before types",
    "declare const a: number;\ninterface B {}\nconst c = 1;",
  ],
  [
    "module augmentation before code",
    "declare global { interface A {} }\nconst b = 1;",
  ],
  ["no types", "const a = 1;\nfunction b() {}"],
];

const misplacedTypes = [
  ["type after a function", "function Hero() {}\ntype Props = {};", [2]],
  ["interface after a constant", "const a = 1;\ninterface B {}", [2]],
  [
    "exported type after a function",
    "export function f() {}\nexport type T = {};",
    [2],
  ],
  [
    "default-exported interface after code",
    "const a = 1;\nexport default interface B {}",
    [2],
  ],
  [
    "module augmentation after code",
    "const a = 1;\ndeclare global { interface B {} }",
    [2],
  ],
  [
    "type between functions",
    "function a() {}\ntype T = {};\nfunction b() {}",
    [2],
  ],
  [
    "each misplaced type is reported",
    "const a = 1;\ntype A = {};\ntype B = {};",
    [2, 3],
  ],
];

function violationLinesIn(code) {
  return new Linter().verify(code, linterConfig).map((message) => message.line);
}

describe("types-before-code accepts", () => {
  it.each(validPlacements)("%s", (_label, code) => {
    expect(violationLinesIn(code)).toEqual([]);
  });
});

describe("types-before-code reports", () => {
  it.each(misplacedTypes)("%s", (_label, code, expectedLines) => {
    expect(violationLinesIn(code)).toEqual(expectedLines);
  });
});
