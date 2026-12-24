import tsParser from "@typescript-eslint/parser";
import { RuleTester } from "eslint";
import { describe, it } from "vitest";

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
  ],
});
