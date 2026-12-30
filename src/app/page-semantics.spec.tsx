import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { resume } from "@/content/resume/resume";

import { moreControlNames } from "@/components/shared/bullets/expanded-bullets.harness";

import { renderHome } from "@/app/page.harness";
import {
  expectedMoreControlNames,
  headingLevelsIn,
  pageControls,
  skippedHeadingSteps,
} from "@/app/page-semantics.harness";

describe("home page semantics and names", () => {
  it("renders one h1 for the resume name", () => {
    const container = renderHome();

    expect(headingLevelsIn(container).filter((level) => level === 1)).toEqual([
      1,
    ]);
    expect(container.querySelector("h1")).toHaveAccessibleName(
      resume.intro.name,
    );
  });

  it("keeps heading levels in order without skips", () => {
    const levels = headingLevelsIn(renderHome());

    expect(levels[0]).toBe(1);
    expect(skippedHeadingSteps(levels)).toEqual([]);
  });

  it("names the sticky nav, contact footer, and icon-only hint", () => {
    const page = within(renderHome());

    expect(page.getByRole("navigation", { name: "Page" })).toBeInTheDocument();
    expect(
      page.getByRole("contentinfo", { name: "Contact" }),
    ).toBeInTheDocument();
    expect(
      page.getByRole("button", { name: "About skill filters" }),
    ).toBeInTheDocument();
  });

  it("gives every link and button an accessible name", () => {
    const controls = pageControls(renderHome());

    expect(controls.length).toBeGreaterThan(0);
    controls.forEach((control) => {
      expect(control).toHaveAccessibleName(/\S/);
    });
  });

  it("names each More control with its experience or project subject", () => {
    expect(moreControlNames(renderHome())).toEqual(expectedMoreControlNames());
  });

  it("gives each More control a unique accessible name", () => {
    const names = moreControlNames(renderHome());

    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
  });
});
