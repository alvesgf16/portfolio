import { Linter } from "eslint";
import { expect } from "vitest";

import noMixedJsxElements from "./no-mixed-jsx-elements.mjs";

export function lint(code) {
  return new Linter().verify(code, {
    plugins: {
      local: { rules: { "no-mixed-jsx-elements": noMixedJsxElements } },
    },
    rules: { "local/no-mixed-jsx-elements": "error" },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  });
}

export function expectValid(code) {
  expect(lint(code)).toEqual([]);
}

export function expectMixed(code, expected) {
  const messages = lint(code);

  expect(messages.map(({ messageId }) => messageId)).toEqual(
    expected.map(() => "mixed"),
  );
  expect(messages.map(({ message }) => message)).toEqual(
    expected.map(
      ({ name, intrinsic, custom }) =>
        `Component "${name}" mixes native elements (${intrinsic}) with custom components (${custom}). Extract one group into its own component.`,
    ),
  );
}
