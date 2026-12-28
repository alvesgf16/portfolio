import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import tsParser from "@typescript-eslint/parser";
import { RuleTester } from "eslint";
import { afterAll, describe, it } from "vitest";

import oneExportPerModule from "./one-export-per-module.mjs";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tsParser } });

const extraRuntimeExport = (code, name) => ({
  code,
  errors: [{ messageId: "extraRuntimeExport", data: { name } }],
});

ruleTester.run("one-export-per-module", oneExportPerModule, {
  valid: [
    "export function toggle() {}",
    "export default function Page() {}",
    "export type First = string; export interface Second {}",
    "type Hidden = string; export { Hidden }; export type Other = number;",
    "const helper = 1; type Props = {}; export const value = helper;",
    "export const { first: renamed = fallback } = source;",
    "export const [first] = source;",
    "export function parse(value: string): void; export function parse(value: number): void; export function parse(value: unknown) {}",
    "export default function parse(value: string): void; export default function parse(value: unknown) {}",
    "export interface Item {} export class Item {}",
    "export namespace First { export type Value = string; } export namespace Second { export interface Value {} }",
    "export declare const first: string; export declare function second(): void; export declare class Third {}",
    "export default interface Item {} export type Other = string;",
    "interface Item {} export default Item; export type Other = string;",
  ],
  invalid: [
    extraRuntimeExport(
      "export function first() {} export function second() {}",
      "second",
    ),
    extraRuntimeExport("export const first = 1, second = 2;", "second"),
    extraRuntimeExport(
      "const first = 1; const second = 2; export { first, second };",
      "second",
    ),
    extraRuntimeExport(
      "export const metadata = {}; export default function Page() {}",
      "default",
    ),
    {
      code: "export type Props = {}; export function Widget() {}",
      errors: [{ messageId: "typeBesideRuntime", data: { name: "Props" } }],
    },
    extraRuntimeExport(
      "export const { first, nested: { second = 1 } } = source;",
      "second",
    ),
    extraRuntimeExport("export const [first, , ...rest] = source;", "rest"),
    extraRuntimeExport(
      "export const { [computed]: first, ...rest } = source;",
      "rest",
    ),
    extraRuntimeExport(
      "export namespace First { export const first = 1; } export namespace Second { export const second = 2; }",
      "Second",
    ),
    {
      code: "export namespace First { export const first = 1; } export type Other = string;",
      errors: [{ messageId: "typeBesideRuntime", data: { name: "Other" } }],
    },
    {
      code: "interface Item {} class Item {} export { Item }; export type Other = string;",
      errors: [{ messageId: "typeBesideRuntime", data: { name: "Other" } }],
    },
    extraRuntimeExport(
      "interface Item {} class Item {} export { Item }; export const other = 1;",
      "other",
    ),
    extraRuntimeExport(
      "export function parse(value: string): void; export function parse(value: unknown) {} export const other = 1;",
      "other",
    ),
    extraRuntimeExport(
      "const value = 1; export { value as first, value as second };",
      "second",
    ),
    {
      code: "export declare const first: string; export const second = 1;",
      errors: [{ messageId: "typeBesideRuntime", data: { name: "first" } }],
    },
  ],
});

const fixtureDirectory = fs.mkdtempSync(
  path.join(os.tmpdir(), "one-export-per-module-"),
);
const fixtureModules = {
  "single.ts": "export const first = 1; export default function Page() {}",
  "multiple.ts": "export const first = 1; export const second = 2;",
  "types.ts": "export interface First {} export type Second = string;",
  "nested.ts": 'export * from "./multiple";',
  "cycle.ts": 'export * from "./cycle"; export const first = 1;',
  "index.ts": "",
};

Object.entries(fixtureModules).forEach(([name, content]) => {
  fs.writeFileSync(path.join(fixtureDirectory, name), content);
});

afterAll(() => {
  fs.rmSync(fixtureDirectory, { recursive: true, force: true });
});

const fixtureFilename = path.join(fixtureDirectory, "index.ts");
const validStarExport = (code) => ({ code, filename: fixtureFilename });
const invalidStarExport = (code, name) => ({
  ...extraRuntimeExport(code, name),
  filename: fixtureFilename,
});

ruleTester.run("one-export-per-module star exports", oneExportPerModule, {
  valid: [
    validStarExport('export * from "./single";'),
    validStarExport('export * from "./types"; export type Third = string;'),
    validStarExport('export * from "./cycle";'),
    validStarExport('export * as source from "./multiple";'),
    validStarExport('export type * from "./multiple";'),
    validStarExport('export * from "./single"; export * from "./cycle";'),
  ],
  invalid: [
    invalidStarExport('export * from "./multiple";', "second"),
    invalidStarExport('export * from "./nested";', "second"),
    invalidStarExport(
      'export * from "./single"; export const second = 2;',
      "second",
    ),
    {
      code: 'export * from "./types"; export const first = 1;',
      filename: fixtureFilename,
      errors: [
        { messageId: "typeBesideRuntime", data: { name: "First" } },
        { messageId: "typeBesideRuntime", data: { name: "Second" } },
      ],
    },
    {
      code: 'export * from "./missing";',
      filename: fixtureFilename,
      errors: [
        {
          messageId: "unresolvedStarExport",
          data: { name: "./missing" },
        },
      ],
    },
  ],
});
