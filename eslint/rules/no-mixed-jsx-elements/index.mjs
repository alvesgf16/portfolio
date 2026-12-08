// Clean Code Ch.6 / Ch.11: a component renders native HTML or composes custom
// components, not both.

import { enterComponent } from "./enter-component.mjs";
import { exitComponent } from "./exit-component.mjs";
import { recordElement } from "./record-element.mjs";

const noMixedJsxElements = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow a component from rendering native HTML elements and custom components together.",
    },
    schema: [],
    messages: {
      mixed:
        'Component "{{name}}" mixes native elements ({{intrinsic}}) with custom components ({{custom}}). Extract one group into its own component.',
    },
  },
  create(context) {
    const componentStack = [];

    return {
      FunctionDeclaration: (node) => enterComponent(componentStack, node),
      FunctionExpression: (node) => enterComponent(componentStack, node),
      ArrowFunctionExpression: (node) => enterComponent(componentStack, node),
      "FunctionDeclaration:exit": (node) =>
        exitComponent(context, componentStack, node),
      "FunctionExpression:exit": (node) =>
        exitComponent(context, componentStack, node),
      "ArrowFunctionExpression:exit": (node) =>
        exitComponent(context, componentStack, node),
      JSXOpeningElement: (node) => recordElement(context, componentStack, node),
    };
  },
};

export default noMixedJsxElements;
