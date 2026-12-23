import { describe, expect, it } from "vitest";

import {
  renderedSectionIds,
  renderFilteredResumeMain,
} from "@/components/layout/filtered-layout.harness";
import {
  clearSkills,
  toggleSkill,
} from "@/components/shared/skill-filter.harness";

describe("FilteredResumeMain", () => {
  it("shows every section while no skill is selected", () => {
    const container = renderFilteredResumeMain();

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });

  it("keeps a filtered section that has a matching entry", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "React");

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });

  it("hides a filtered section with no matching entry", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "Go");

    expect(renderedSectionIds(container)).toEqual(["summary"]);
  });

  it("shows a hidden section again once the selection is cleared", () => {
    const container = renderFilteredResumeMain();

    toggleSkill(container, "Go");
    clearSkills(container);

    expect(renderedSectionIds(container)).toEqual(["summary", "skills"]);
  });
});
