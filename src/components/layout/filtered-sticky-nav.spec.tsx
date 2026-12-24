import { describe, expect, it } from "vitest";

import {
  navHrefs,
  renderFilteredStickyNav,
} from "@/components/layout/filtered-layout.harness";
import { toggleSkill } from "@/components/shared/skill-filter.harness";

describe("FilteredStickyNav", () => {
  it("links every section while no skill is selected", () => {
    const container = renderFilteredStickyNav();

    expect(navHrefs(container)).toEqual(["#summary", "#skills", "#contact"]);
  });

  it("drops the link to a section hidden by the filter", () => {
    const container = renderFilteredStickyNav();

    toggleSkill(container, "Go");

    expect(navHrefs(container)).toEqual(["#summary", "#contact"]);
  });

  it("restores the link once the skill is deselected", () => {
    const container = renderFilteredStickyNav();

    toggleSkill(container, "Go");
    toggleSkill(container, "Go");

    expect(navHrefs(container)).toEqual(["#summary", "#skills", "#contact"]);
  });
});
