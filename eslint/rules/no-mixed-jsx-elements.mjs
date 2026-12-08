// Clean Code Ch.6 / Ch.11: a component renders native HTML or composes custom
// components, not both. Nested render callbacks (e.g. `.map(...)`) belong to
// the enclosing component; nested named components get their own frame.
// A component's name comes from its declaration, even when the function is
// wrapped (memo, forwardRef) or exported anonymously.

const INTRINSIC_NAME_PATTERN = /^[a-z]/;
const COMPONENT_NAME_PATTERN = /^[A-Z]/;
const DEFAULT_EXPORT_NAME = "default export";
const WRAPPER_NAMES = new Set(["memo", "forwardRef"]);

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
    const frames = [];

    return {
      FunctionDeclaration: (node) => enterFunction(frames, node),
      FunctionExpression: (node) => enterFunction(frames, node),
      ArrowFunctionExpression: (node) => enterFunction(frames, node),
      "FunctionDeclaration:exit": (node) => exitFunction(context, frames, node),
      "FunctionExpression:exit": (node) => exitFunction(context, frames, node),
      "ArrowFunctionExpression:exit": (node) =>
        exitFunction(context, frames, node),
      JSXOpeningElement: (node) => recordElement(context, frames, node),
    };
  },
};

function enterFunction(frames, node) {
  const name = componentNameOf(node);

  if (isComponentName(name)) {
    frames.push({ node, name, intrinsic: new Set(), custom: new Set() });
  }
}

function exitFunction(context, frames, node) {
  if (frames.at(-1)?.node !== node) {
    return;
  }

  const frame = frames.pop();

  if (frame.intrinsic.size > 0 && frame.custom.size > 0) {
    context.report({
      node,
      messageId: "mixed",
      data: {
        name: frame.name,
        intrinsic: [...frame.intrinsic].join(", "),
        custom: [...frame.custom].join(", "),
      },
    });
  }
}

function recordElement(context, frames, node) {
  const frame = frames.at(-1);
  const kind = elementKindOf(node.name);

  if (frame === undefined || kind === null) {
    return;
  }

  const tagName = context.sourceCode.getText(node.name);

  frame[kind].add(`<${tagName}>`);
}

function elementKindOf(nameNode) {
  if (isFragment(nameNode)) {
    return null;
  }

  if (nameNode.type === "JSXMemberExpression") {
    return "custom";
  }

  if (nameNode.type !== "JSXIdentifier") {
    return null;
  }

  return INTRINSIC_NAME_PATTERN.test(nameNode.name) ? "intrinsic" : "custom";
}

function isFragment(nameNode) {
  return nameNode.type === "JSXMemberExpression"
    ? nameNode.object.name === "React" && nameNode.property.name === "Fragment"
    : nameNode.name === "Fragment";
}

function isComponentName(name) {
  return name === undefined
    ? false
    : name === DEFAULT_EXPORT_NAME || COMPONENT_NAME_PATTERN.test(name);
}

function componentNameOf(node) {
  if (node.type === "FunctionDeclaration") {
    return node.parent?.type === "ExportDefaultDeclaration"
      ? DEFAULT_EXPORT_NAME
      : node.id?.name;
  }

  return declaredNameOf(wrappedFunctionRoot(node));
}

function wrappedFunctionRoot(node) {
  const { parent } = node;

  return isWrapperCall(parent) ? wrappedFunctionRoot(parent) : node;
}

function isWrapperCall(node) {
  return (
    node?.type === "CallExpression" &&
    WRAPPER_NAMES.has(calleeNameOf(node.callee))
  );
}

function calleeNameOf(callee) {
  return callee.type === "Identifier" ? callee.name : callee.property?.name;
}

function declaredNameOf(node) {
  return node.parent?.type === "ExportDefaultDeclaration"
    ? DEFAULT_EXPORT_NAME
    : variableNameOf(node);
}

function variableNameOf(node) {
  const { parent } = node;

  if (parent?.type !== "VariableDeclarator" || parent.init !== node) {
    return undefined;
  }

  return parent.id.type === "Identifier" ? parent.id.name : undefined;
}

export default noMixedJsxElements;
