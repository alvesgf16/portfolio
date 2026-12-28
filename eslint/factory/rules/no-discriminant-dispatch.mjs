// A switch on a kind, type, or variant names each variant at the call site,
// and so does a decision with two or more equality comparisons on one, even
// in a single test or in `switch (true)` case tests. One decision is the ifs
// of a statement list, or an if outside any list (a braceless body), plus
// their else-if and else-block branches; each of its branches that compares a
// discriminant repeated within that decision is reported. Equivalent access
// forms, such as `entry.kind`, `entry?.kind`, and `entry["kind"]`, read the
// same discriminant. A guard followed by one comparison stays a
// predicate. Named predicates (`isVolunteer(entry)`) satisfy the rule; whether
// the variants belong in a table, registry, or injected function is the
// judgment call in the `boundaries.dispatch-through-tables` guide entry.
// Functions and classes used as a test, or nested inside one, are not
// searched: their bodies are not the test.
// Detection matches the discriminant names written in the decision itself; it
// does not follow values renamed through assignments or destructuring.
// A switch with one discriminant comparison in its case tests and a `default`
// fallback is also reported.

import {
  isBinaryExpression,
  isBlockStatement,
  isIdentifier,
  isIfStatement,
  isLiteralString,
  isMemberExpression,
  isProperty,
  isTemplateLiteral,
} from "../lib/ast-node-type.mjs";
import { expressionIdentityOf } from "../lib/expression-identity.mjs";

const discriminantName = /^(kind|type|variant)$|(Kind|Type|Variant)$/;
const equalityOperators = ["===", "!==", "==", "!="];
const nestedBodyTypes = [
  "ArrowFunctionExpression",
  "FunctionExpression",
  "ClassExpression",
];
// Type-only nodes can hold names such as EntryKind; only these TS nodes wrap
// a runtime expression that the discriminant walk should still enter.
const runtimeTsNodeTypes = [
  "TSAsExpression",
  "TSInstantiationExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
];

// An else block's ifs belong to the enclosing decision
const decisionContainers =
  "Program, StaticBlock, BlockStatement:not(IfStatement > BlockStatement.alternate)";

const loneDecisions =
  "IfStatement:not(:matches(Program, StaticBlock, BlockStatement, SwitchCase) > IfStatement, IfStatement > IfStatement.alternate)";

const noDiscriminantDispatch = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow switch dispatch and repeated comparisons on kind, type, or variant discriminants, including within a single if test.",
    },
    schema: [],
    messages: {
      dispatch:
        "Dispatch on a kind, type, or variant through a table, registry, or injected function, not a switch or repeated comparisons.",
    },
  },
  create(context) {
    return {
      SwitchStatement: (statement) => reportSwitch(context, statement),
      [decisionContainers]: (container) => reportChain(context, container.body),
      SwitchCase: (switchCase) => reportChain(context, switchCase.consequent),
      [loneDecisions]: (statement) => reportChain(context, [statement]),
    };
  },
};

function reportSwitch(context, statement) {
  const { visitorKeys } = context.sourceCode;

  if (
    dispatchesOnSwitchValue(statement, visitorKeys) ||
    dispatchesOnCaseTests(statement, visitorKeys)
  ) {
    report(context, statement);
  }
}

function dispatchesOnSwitchValue(statement, visitorKeys) {
  return someNodeWithin(
    statement.discriminant,
    isDiscriminantName,
    visitorKeys,
  );
}

function dispatchesOnCaseTests(statement, visitorKeys) {
  const comparisonsIn = (switchCase) =>
    comparisonsInCase(switchCase, visitorKeys);
  const comparisons = statement.cases.flatMap(comparisonsIn);

  return (
    repeatedDiscriminantsOf(comparisons).size > 0 ||
    (comparisons.length > 0 && statement.cases.some(isDefaultCase))
  );
}

function repeatedDiscriminantsOf(comparisons) {
  const counts = new Map();
  const count = (identity) =>
    counts.set(identity, (counts.get(identity) ?? 0) + 1);
  const isRepeated = ([, occurrences]) => occurrences > 1;
  const identityOf = ([identity]) => identity;

  comparisons.flat().forEach(count);

  return new Set([...counts].filter(isRepeated).map(identityOf));
}

function isDefaultCase(switchCase) {
  return switchCase.test === null;
}

function comparisonsInCase(switchCase, visitorKeys) {
  if (switchCase.test) {
    return discriminantComparisonsIn(switchCase.test, visitorKeys);
  }

  return [];
}

function reportChain(context, statements) {
  const { visitorKeys } = context.sourceCode;
  const decisionOf = (branch) => ({
    branch,
    comparisons: discriminantComparisonsIn(branch.test, visitorKeys),
  });
  const comparisonsOf = (decision) => decision.comparisons;
  const decisions = branchesIn(statements).map(decisionOf);
  const repeated = repeatedDiscriminantsOf(decisions.flatMap(comparisonsOf));
  const isRepeated = (identity) => repeated.has(identity);
  const dispatches = ({ comparisons }) => comparisons.flat().some(isRepeated);
  const reportDecision = ({ branch }) => report(context, branch);

  decisions.filter(dispatches).forEach(reportDecision);
}

function branchesIn(statements) {
  return statements.filter(isIfStatement).flatMap(branchesOf);
}

function branchesOf(statement) {
  return [statement, ...elseBranchesOf(statement.alternate)];
}

function elseBranchesOf(alternate) {
  if (isIfStatement(alternate)) {
    return branchesOf(alternate);
  }

  return isBlockStatement(alternate) ? branchesIn(alternate.body) : [];
}

// Each comparison lists the discriminants it reads directly. A discriminant
// inside a nested equality belongs to that inner comparison, so wrapping a
// single comparison does not count it twice.
function discriminantComparisonsIn(test, visitorKeys) {
  const identity = (name) =>
    expressionIdentityOf(discriminantExpressionOf(name), visitorKeys);
  const discriminantsOf = (comparison) => [
    ...new Set(directDiscriminantsOf(comparison, visitorKeys).map(identity)),
  ];
  const readsDiscriminant = (discriminants) => discriminants.length > 0;

  return equalityNodesWithin(test, visitorKeys)
    .map(discriminantsOf)
    .filter(readsDiscriminant);
}

function equalityNodesWithin(node, visitorKeys) {
  const inChild = (child) => equalityNodesWithin(child, visitorKeys);

  if (nestedBodyTypes.includes(node.type)) {
    return [];
  }

  const nested = childrenOf(node, visitorKeys).flatMap(inChild);

  return isEquality(node) ? [node, ...nested] : nested;
}

function isEquality(node) {
  return isBinaryExpression(node) && equalityOperators.includes(node.operator);
}

function directDiscriminantsOf(comparison, visitorKeys) {
  const inChild = (child) => directDiscriminantsWithin(child, visitorKeys);

  return childrenOf(comparison, visitorKeys).flatMap(inChild);
}

function directDiscriminantsWithin(node, visitorKeys) {
  const inChild = (child) => directDiscriminantsWithin(child, visitorKeys);

  if (nestedBodyTypes.includes(node.type) || isEquality(node)) {
    return [];
  }

  if (isDiscriminantName(node)) {
    return [node];
  }

  return childrenOf(node, visitorKeys).flatMap(inChild);
}

function discriminantExpressionOf(name) {
  const { parent } = name;
  const isDotProperty =
    isMemberExpression(parent) && !parent.computed && parent.property === name;

  return isDotProperty || isDiscriminantKey(name) ? parent : name;
}

function isDiscriminantName(node) {
  return isIdentifier(node)
    ? isDiscriminantReference(node)
    : isDiscriminantKey(node);
}

function isDiscriminantReference(identifier) {
  return (
    discriminantName.test(identifier.name) && !isObjectLiteralKey(identifier)
  );
}

// `{ kind: "x" }` names a key, not a value; shorthand `{ kind }` reads one
function isObjectLiteralKey(identifier) {
  const property = identifier.parent;

  return (
    isProperty(property) &&
    property.key === identifier &&
    !property.computed &&
    !property.shorthand
  );
}

function isDiscriminantKey(node) {
  return (
    isComputedKeyOf(node.parent, node) &&
    (isDiscriminantLiteral(node) || isDiscriminantTemplate(node))
  );
}

function isComputedKeyOf(parent, key) {
  return (
    isMemberExpression(parent) && parent.computed && parent.property === key
  );
}

function isDiscriminantLiteral(node) {
  return isLiteralString(node) && discriminantName.test(node.value);
}

function isDiscriminantTemplate(node) {
  return (
    isTemplateLiteral(node) &&
    node.expressions.length === 0 &&
    node.quasis.every(isDiscriminantQuasi)
  );
}

function isDiscriminantQuasi(quasi) {
  return discriminantName.test(quasi.value.cooked);
}

function someNodeWithin(node, predicate, visitorKeys) {
  return nodesWithin(node, predicate, visitorKeys).length > 0;
}

function nodesWithin(node, predicate, visitorKeys) {
  const nodesInChild = (child) => nodesWithin(child, predicate, visitorKeys);

  if (nestedBodyTypes.includes(node.type)) {
    return [];
  }

  if (predicate(node)) {
    return [node];
  }

  return childrenOf(node, visitorKeys).flatMap(nodesInChild);
}

function childrenOf(node, visitorKeys) {
  const valuesAt = (key) => [node[key]].flat();
  const isNode = (value) => typeof value?.type === "string";
  const isOutsideNestedBody = (child) => !nestedBodyTypes.includes(child.type);

  return (visitorKeys[node.type] ?? [])
    .flatMap(valuesAt)
    .filter(isNode)
    .filter(isRuntimeNode)
    .filter(isOutsideNestedBody);
}

function isRuntimeNode(node) {
  return !node.type.startsWith("TS") || runtimeTsNodeTypes.includes(node.type);
}

function report(context, node) {
  context.report({ node, messageId: "dispatch" });
}

export default noDiscriminantDispatch;
