// Clean Code Ch.6 / Ch.11: a scope renders native HTML or composes custom
// components, not both. Module-level JSX (e.g. section maps) uses the same
// rule so custom-only trees stay legal and mixes still report.

import { enterFunction, enterModule } from "./enter-scope.mjs";
import { exitScope } from "./exit-scope.mjs";
import { recordElement } from "./record-element.mjs";

const noMixedJsxElements = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow mixing native HTML elements and custom components in the same JSX scope.",
    },
    schema: [],
    messages: {
      mixed:
        '"{{name}}" mixes native elements ({{intrinsic}}) with custom components ({{custom}}). Extract one group into its own component.',
    },
  },
  create(context) {
    const scopeStack = [];

    return {
      Program: (node) => enterModule(scopeStack, node),
      "Program:exit": (node) => exitScope(context, scopeStack, node),
      FunctionDeclaration: (node) => enterFunction(scopeStack, node),
      "FunctionDeclaration:exit": (node) =>
        exitScope(context, scopeStack, node),
      FunctionExpression: (node) => enterFunction(scopeStack, node),
      "FunctionExpression:exit": (node) => exitScope(context, scopeStack, node),
      ArrowFunctionExpression: (node) => enterFunction(scopeStack, node),
      "ArrowFunctionExpression:exit": (node) =>
        exitScope(context, scopeStack, node),
      JSXOpeningElement: (node) => recordElement(context, scopeStack, node),
    };
  },
};

export default noMixedJsxElements;
