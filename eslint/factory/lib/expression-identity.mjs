// Identifies equivalent expressions regardless of whitespace, optional
// chaining, or dot versus computed access with a static property name.

const wrapperTypes = new Set([
  "ChainExpression",
  "ParenthesizedExpression",
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);
const ignoredAttributes = new Set(["type", "start", "end", "optional", "raw"]);
const primitiveTypes = new Set(["string", "number", "boolean"]);

const serializers = {
  Identifier: namedIdentityOf,
  Literal: literalIdentityOf,
  MemberExpression: memberIdentityOf,
  TemplateElement: templateElementIdentityOf,
};

const staticPropertyValues = {
  Literal: (property) => String(property.value),
  TemplateLiteral: (property) => property.quasis[0].value.cooked,
};

export function expressionIdentityOf(node, visitorKeys) {
  if (wrapperTypes.has(node.type)) {
    return expressionIdentityOf(node.expression, visitorKeys);
  }

  const serialize = Object.hasOwn(serializers, node.type)
    ? serializers[node.type]
    : genericIdentityOf;

  return serialize(node, visitorKeys);
}

function namedIdentityOf(node) {
  return JSON.stringify([node.type, node.name]);
}

function literalIdentityOf(node) {
  const { value, regex } = node;

  return regex
    ? JSON.stringify(["Literal", "regex", regex.pattern, regex.flags])
    : JSON.stringify(["Literal", typeof value, String(value)]);
}

function memberIdentityOf(node, visitorKeys) {
  return JSON.stringify([
    "member",
    expressionIdentityOf(node.object, visitorKeys),
    propertyIdentityOf(node, visitorKeys),
  ]);
}

function propertyIdentityOf(member, visitorKeys) {
  const { property } = member;

  if (!member.computed) {
    return JSON.stringify([property.type, property.name]);
  }

  return isStaticProperty(property)
    ? JSON.stringify([
        "Identifier",
        staticPropertyValues[property.type](property),
      ])
    : JSON.stringify(["dynamic", expressionIdentityOf(property, visitorKeys)]);
}

function isStaticProperty(property) {
  const checks = {
    Literal: isPrimitiveLiteral,
    TemplateLiteral: isStaticTemplate,
  };
  const check = checks[property.type];

  return Boolean(check?.(property));
}

function isPrimitiveLiteral(property) {
  return !property.regex;
}

function isStaticTemplate(property) {
  return property.expressions.length === 0;
}

// A tag function receives the raw text as well as the cooked text, so
// different escape sequences can produce different objects.
function templateElementIdentityOf(node) {
  const { cooked, raw } = node.value;
  const isTagged = node.parent?.parent?.type === "TaggedTemplateExpression";

  return JSON.stringify([node.type, cooked, isTagged ? raw : null]);
}

function genericIdentityOf(node, visitorKeys) {
  const childIdentity = (key) => [
    key,
    childIdentitiesOf(node[key], visitorKeys),
  ];

  return JSON.stringify([
    node.type,
    attributesOf(node),
    (visitorKeys[node.type] ?? []).map(childIdentity),
  ]);
}

function attributesOf(node) {
  const isAttribute = ([key, value]) =>
    !ignoredAttributes.has(key) && primitiveTypes.has(typeof value);

  return Object.entries(node).filter(isAttribute);
}

function childIdentitiesOf(value, visitorKeys) {
  const identity = (child) => childIdentityOf(child, visitorKeys);

  return [value ?? null].flat().map(identity);
}

function childIdentityOf(child, visitorKeys) {
  return child ? expressionIdentityOf(child, visitorKeys) : null;
}
