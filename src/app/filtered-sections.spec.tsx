import { describe, expect, it } from "vitest";

import {
  expectedLayout,
  renderFilteredHome,
} from "@/app/filtered-sections.harness";

const fullLayout = expectedLayout(
  "summary skills experience project education additional",
);

describe("filtered home page", () => {
  it("shows every section and nav link while no skill is selected", () => {
    const home = renderFilteredHome();

    expect(home.layout()).toEqual(fullLayout);
  });

  it("hides Experience and its nav link when only the project matches", () => {
    const home = renderFilteredHome();

    home.click("Supabase");

    expect(home.layout()).toEqual(
      expectedLayout("summary skills project education additional"),
    );
  });

  it("hides the project and its nav link when only Experience matches", () => {
    const home = renderFilteredHome();

    home.click("JavaScript");

    expect(home.layout()).toEqual(
      expectedLayout("summary skills experience education additional"),
    );
  });

  it("restores hidden sections and nav links when the skill is deselected", () => {
    const home = renderFilteredHome();

    home.click("Supabase");
    home.click("Supabase");

    expect(home.layout()).toEqual(fullLayout);
  });

  it("restores hidden sections and nav links when filters are cleared", () => {
    const home = renderFilteredHome();

    home.click("Supabase");
    home.click("Clear filters");

    expect(home.layout()).toEqual(fullLayout);
  });
});
