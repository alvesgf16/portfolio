import { describe, expect, it } from "vitest";

import {
  experienceFixture,
  initechFixture,
} from "@/components/experience/experience-timeline.harness";
import {
  renderedCompanies,
  renderFilteredExperience,
} from "@/components/experience/filtered-experience-timeline.harness";
import { toggleSkill } from "@/components/shared/skill-filter.harness";

describe("FilteredExperienceTimeline", () => {
  it("shows every entry while no skill is selected", () => {
    const container = renderFilteredExperience();

    expect(renderedCompanies(container)).toEqual([
      initechFixture.company,
      experienceFixture.company,
    ]);
  });

  it("hides entries that use none of the selected skills", () => {
    const container = renderFilteredExperience();

    toggleSkill(container, "Go");

    expect(renderedCompanies(container)).toEqual([initechFixture.company]);
  });

  it("keeps entries that use any selected skill", () => {
    const container = renderFilteredExperience();

    toggleSkill(container, "Go");
    toggleSkill(container, "React");

    expect(renderedCompanies(container)).toEqual([
      initechFixture.company,
      experienceFixture.company,
    ]);
  });

  it("shows every entry again once the skill is deselected", () => {
    const container = renderFilteredExperience();

    toggleSkill(container, "Go");
    toggleSkill(container, "Go");

    expect(renderedCompanies(container)).toEqual([
      initechFixture.company,
      experienceFixture.company,
    ]);
  });
});
