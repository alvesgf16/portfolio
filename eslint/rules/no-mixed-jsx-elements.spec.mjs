// TEMPORARY: safety net for refactoring eslint/rules. Delete when no longer needed.

import { describe, expect, it } from "vitest";

import {
  expectMixed,
  expectValid,
  lint,
} from "./no-mixed-jsx-elements.harness.mjs";

describe("no-mixed-jsx-elements: valid", () => {
  it.each([
    ["only native elements", "function Hero() { return <div><p /></div>; }"],
    [
      "only custom components",
      "function Hero() { return <Wrap><Inner /></Wrap>; }",
    ],
    ["no JSX", "function Hero() { return null; }"],
    [
      "fragment shorthand with native",
      "function Hero() { return <><p /></>; }",
    ],
    [
      "fragment with custom",
      "function Hero() { return <Fragment><Inner /></Fragment>; }",
    ],
    [
      "React.Fragment with native",
      "function Hero() { return <React.Fragment><p /></React.Fragment>; }",
    ],
    [
      "React.Fragment with custom",
      "function Hero() { return <React.Fragment><Inner /></React.Fragment>; }",
    ],
    [
      "non-component function mixing",
      "function helper() { return <div><Inner /></div>; }",
    ],
    ["lowercase const arrow", "const helper = () => <div><Inner /></div>;"],
    [
      "function wrapped by a non-wrapper call",
      "const Hero = wrap(() => <div><Inner /></div>);",
    ],
    [
      "function in a destructured declarator",
      "const { Hero } = () => <div><Inner /></div>;",
    ],
    [
      "function as an object property",
      "const parts = { Hero: () => <div><Inner /></div> };",
    ],
    ["JSX outside any function", "const element = <div><Inner /></div>;"],
    ["namespaced native element", "function Hero() { return <svg:rect />; }"],
    [
      "namespaced element with custom",
      "function Hero() { return <Wrap><svg:rect /></Wrap>; }",
    ],
  ])("allows %s", (_label, code) => {
    expectValid(code);
  });

  it("gives a nested named component its own frame", () => {
    expectValid(`
      function Outer() {
        const Inner = () => <div />;
        return <Wrap><Inner /></Wrap>;
      }
    `);
  });
});

describe("no-mixed-jsx-elements: invalid core", () => {
  it("reports a component mixing native and custom elements", () => {
    expectMixed("function Hero() { return <div><Inner /></div>; }", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports a member-expression tag as custom", () => {
    expectMixed("function Hero() { return <div><Ui.Card /></div>; }", [
      { name: "Hero", intrinsic: "<div>", custom: "<Ui.Card>" },
    ]);
  });

  it("reports a deeply nested member-expression tag using source text", () => {
    expectMixed("function Hero() { return <p><A.B.C /></p>; }", [
      { name: "Hero", intrinsic: "<p>", custom: "<A.B.C>" },
    ]);
  });

  it("lists each distinct tag once, in first-seen order", () => {
    expectMixed(
      `function Hero() {
        return <div><p /><p /><B /><A /><B /><span /></div>;
      }`,
      [{ name: "Hero", intrinsic: "<div>, <p>, <span>", custom: "<B>, <A>" }],
    );
  });

  it("counts self-closing and paired elements alike", () => {
    expectMixed("function Hero() { return <div></div> && <Inner />; }", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("attributes JSX in render callbacks to the enclosing component", () => {
    expectMixed(
      `function List() {
        return <ul>{items.map((item) => <Item key={item} />)}</ul>;
      }`,
      [{ name: "List", intrinsic: "<ul>", custom: "<Item>" }],
    );
  });

  it("ignores fragments but still reports the surrounding mix", () => {
    expectMixed("function Hero() { return <><div /><Inner /></>; }", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("attributes lowercase nested helper functions to the enclosing component", () => {
    expectMixed(
      `function Hero() {
        const helper = () => <div />;
        return <Wrap>{helper()}</Wrap>;
      }`,
      [{ name: "Hero", intrinsic: "<div>", custom: "<Wrap>" }],
    );
  });

  it("reports arrow components assigned to a const", () => {
    expectMixed("const Hero = () => <div><Inner /></div>;", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports function-expression components", () => {
    expectMixed("const Hero = function () { return <div><Inner /></div>; };", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports on the function node", () => {
    const [message] = lint(
      "const x = 1;\nfunction Hero() { return <div><Inner /></div>; }",
    );

    expect(message.line).toBe(2);
    expect(message.column).toBe(1);
  });
});
