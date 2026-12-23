// A list key must not derive from the index parameter of a map / flatMap
// callback, alone or inside a template literal. Keys built from display text
// are a review concern; this rule only sees the index.

import {
  isAssignmentPattern,
  isCallExpression,
  isIdentifier,
  isMemberExpression,
} from "../lib/ast-node-type.mjs";

const listMethods = ["map", "flatMap"];

const noIndexKeys = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow list keys derived from the index of a map or flatMap callback.",
    },
    schema: [],
    messages: {
      indexKey:
        'Key uses "{{name}}", the index from {{method}}(). Key by a stable id from the item instead.',
    },
  },
  create(context) {
    return {
      JSXAttribute: (attribute) => reportIndexKey(context, attribute),
    };
  },
};

function reportIndexKey(context, attribute) {
  if (!isKeyAttribute(attribute)) {
    return;
  }

  const isIndexUse = (indexUse) => indexUse !== undefined;
  const report = (indexUse) => reportIndexUse(context, indexUse);

  referencesWithin(context.sourceCode.getScope(attribute), attribute.value)
    .map(indexUseOf)
    .filter(isIndexUse)
    .forEach(report);
}

function isKeyAttribute(attribute) {
  return attribute.name.name === "key" && attribute.value !== null;
}

// Functions inside the key expression own their references in child scopes,
// so captured indexes are only found by descending into them
function referencesWithin(scope, container) {
  const isInContainer = (reference) =>
    isWithin(reference.identifier, container);
  const isNestedInContainer = (childScope) =>
    isWithin(childScope.block, container);
  const nestedReferences = (childScope) =>
    referencesWithin(childScope, container);

  return [
    ...scope.references.filter(isInContainer),
    ...scope.childScopes.filter(isNestedInContainer).flatMap(nestedReferences),
  ];
}

function isWithin(node, container) {
  return (
    node.range[0] >= container.range[0] && node.range[1] <= container.range[1]
  );
}

// Undefined means the reference is not a map / flatMap index.
function indexUseOf(reference) {
  const definition = definitionOf(reference);

  if (!isParameterDefinition(definition)) {
    return undefined;
  }

  const method = listMethodCalling(definition.node);

  return method && isIndexParameter(definition)
    ? { identifier: reference.identifier, method }
    : undefined;
}

function definitionOf(reference) {
  return reference.resolved?.defs[0];
}

function isParameterDefinition(definition) {
  return definition?.type === "Parameter";
}

function isIndexParameter(definition) {
  return bindingOf(definition.node.params[1]) === definition.name;
}

function bindingOf(parameter) {
  return isAssignmentPattern(parameter) ? parameter.left : parameter;
}

function listMethodCalling(callback) {
  const call = callback.parent;

  return isFirstArgumentOf(call, callback)
    ? listMethodNameOf(call.callee)
    : undefined;
}

function isFirstArgumentOf(call, callback) {
  return isCallExpression(call) && call.arguments[0] === callback;
}

function listMethodNameOf(callee) {
  const isListMethod =
    isMemberExpression(callee) &&
    isIdentifier(callee.property) &&
    listMethods.includes(callee.property.name);

  return isListMethod ? callee.property.name : undefined;
}

function reportIndexUse(context, indexUse) {
  context.report({
    node: indexUse.identifier,
    messageId: "indexKey",
    data: { name: indexUse.identifier.name, method: indexUse.method },
  });
}

export default noIndexKeys;
