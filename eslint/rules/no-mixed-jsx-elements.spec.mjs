// TEMPORARY: safety net for refactoring eslint/rules. Delete when no longer needed.

import { describe, expect, it } from "vitest";

import {
  expectMixed,
  expectValid,
  lint,
} from "./no-mixed-jsx-elements.harness.mjs";

describe("no-mixed-jsx-elements: valid", () => {
  it("allows only native elements", () => {
    expectValid("function Hero() { return <div><p /></div>; }");
  });

  it("allows only custom components", () => {
    expectValid("function Hero() { return <Wrap><Inner /></Wrap>; }");
  });

  it("allows no JSX", () => {
    expectValid("function Hero() { return null; }");
  });

  it("allows fragment shorthand with native", () => {
    expectValid("function Hero() { return <><p /></>; }");
  });

  it("allows fragment with custom", () => {
    expectValid("function Hero() { return <Fragment><Inner /></Fragment>; }");
  });

  it("allows React.Fragment with native", () => {
    expectValid(
      "function Hero() { return <React.Fragment><p /></React.Fragment>; }",
    );
  });

  it("allows React.Fragment with custom", () => {
    expectValid(
      "function Hero() { return <React.Fragment><Inner /></React.Fragment>; }",
    );
  });

  it("allows namespaced native element alone", () => {
    expectValid("function Hero() { return <svg:rect />; }");
  });

  it("allows module-scope custom-only section maps", () => {
    expectValid(`
      const sectionContent = {
        summary: <SummaryLede summary={resume.summary} />,
        experience: <ExperienceTimeline entries={resume.experience} />,
      };
    `);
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

describe("no-mixed-jsx-elements: invalid", () => {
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

  it("reports a nested named helper that mixes on its own", () => {
    expectMixed(
      `function Hero() {
        const helper = () => <div><Leaf /></div>;
        return <Wrap>{helper()}</Wrap>;
      }`,
      [{ name: "helper", intrinsic: "<div>", custom: "<Leaf>" }],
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

  it("reports non-component function mixing", () => {
    expectMixed("function helper() { return <div><Inner /></div>; }", [
      { name: "helper", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports lowercase const arrow mixing", () => {
    expectMixed("const helper = () => <div><Inner /></div>;", [
      { name: "helper", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports functions wrapped by a non-wrapper call", () => {
    expectMixed("const Hero = wrap(() => <div><Inner /></div>);", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports functions as object properties", () => {
    expectMixed("const parts = { Hero: () => <div><Inner /></div> };", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports module-scope mixes", () => {
    expectMixed("const element = <div><Inner /></div>;", [
      { name: "module", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports namespaced native mixed with custom", () => {
    expectMixed("function Hero() { return <Wrap><svg:rect /></Wrap>; }", [
      { name: "Hero", intrinsic: "<svg:rect>", custom: "<Wrap>" },
    ]);
  });

  it("reports components wrapped by memo under the declared name", () => {
    expectMixed("const Hero = memo(() => <div><Inner /></div>);", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports components wrapped by React.memo under the declared name", () => {
    expectMixed("const Hero = React.memo(() => <div><Inner /></div>);", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports components wrapped by forwardRef with a function expression", () => {
    expectMixed(
      "const Hero = forwardRef(function () { return <div><Inner /></div>; });",
      [{ name: "Hero", intrinsic: "<div>", custom: "<Inner>" }],
    );
  });

  it("reports components wrapped by memo(forwardRef(...))", () => {
    expectMixed("const Hero = memo(forwardRef(() => <div><Inner /></div>));", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports components wrapped by React.memo(React.forwardRef(...))", () => {
    expectMixed(
      "const Hero = React.memo(React.forwardRef(() => <div><Inner /></div>));",
      [{ name: "Hero", intrinsic: "<div>", custom: "<Inner>" }],
    );
  });

  it("reports a wrapped default export as the default export", () => {
    expectMixed("export default memo(() => <div><Inner /></div>);", [
      { name: "default export", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports default-exported named declarations under their declared name", () => {
    expectMixed(
      "export default function Hero() { return <div><Inner /></div>; }",
      [{ name: "Hero", intrinsic: "<div>", custom: "<Inner>" }],
    );
  });

  it("reports forwardRef-wrapped components", () => {
    expectMixed("const Hero = React.forwardRef(() => <div><Inner /></div>);", [
      { name: "Hero", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports default-exported anonymous components", () => {
    expectMixed("export default function () { return <div><Inner /></div>; }", [
      { name: "default export", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports default-exported arrow components", () => {
    expectMixed("export default () => <div><Inner /></div>;", [
      { name: "default export", intrinsic: "<div>", custom: "<Inner>" },
    ]);
  });

  it("reports outer and nested components independently", () => {
    expectMixed(
      `function Outer() {
        const Inner = () => <div><Leaf /></div>;
        return <p><Wrap /></p>;
      }`,
      [
        { name: "Outer", intrinsic: "<p>", custom: "<Wrap>" },
        { name: "Inner", intrinsic: "<div>", custom: "<Leaf>" },
      ],
    );
  });

  it("does not leak a nested component's elements into its parent", () => {
    expectMixed(
      `function Outer() {
        const Inner = () => <div><Leaf /></div>;
        return <Wrap><Inner /></Wrap>;
      }`,
      [{ name: "Inner", intrinsic: "<div>", custom: "<Leaf>" }],
    );
  });

  it("keeps reporting sibling components separately", () => {
    expectMixed(
      `function A() { return <div><X /></div>; }
       function B() { return <p><Y /></p>; }`,
      [
        { name: "A", intrinsic: "<div>", custom: "<X>" },
        { name: "B", intrinsic: "<p>", custom: "<Y>" },
      ],
    );
  });
});
