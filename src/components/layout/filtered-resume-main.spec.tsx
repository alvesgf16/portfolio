import { describe, expect, it } from "vitest";

import {
  renderedSectionIds,
  renderFilteredResumeMain,
} from "@/components/layout/filtered-layout.harness";
import { toggleSkill } from "@/components/shared/skill-filter.harness";

describe("FilteredResumeMain", () => {
  it("shows every section while no skill is selected", () => {
    const container = renderFilteredResumeMain();

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });

  it("hides a filtered section with no matching entry and keeps the rest", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "Go");

    expect(renderedSectionIds(container)).toEqual(["summary"]);
  });

  it("hides nothing for a selected skill that no entry uses", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "Python");

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });

  it("shows a hidden section again once the skill is deselected", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "Go");
    toggleSkill(container, "Go");

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });
});
