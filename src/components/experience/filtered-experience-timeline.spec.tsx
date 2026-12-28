import { describe, expect, it } from "vitest";

import {
  experienceFixture,
  initechFixture,
} from "@/components/experience/experience-timeline.harness";
import {
  clickFilterControl,
  renderedCompanies,
  renderFilteredExperience,
} from "@/components/experience/filtered-experience-timeline.harness";

const allCompanies = [initechFixture.company, experienceFixture.company];

describe("FilteredExperienceTimeline", () => {
  it("shows every entry while no skill is selected", () => {
    const container = renderFilteredExperience();

    expect(renderedCompanies(container)).toEqual(allCompanies);
  });

  it("hides entries that use none of the selected skills", () => {
    const container = renderFilteredExperience();

    clickFilterControl(container, "Go");

    expect(renderedCompanies(container)).toEqual([initechFixture.company]);
  });

  it("keeps entries that use any selected skill", () => {
    const container = renderFilteredExperience();

    clickFilterControl(container, "Go");
    clickFilterControl(container, "React");

    expect(renderedCompanies(container)).toEqual(allCompanies);
  });

  it("shows every entry again once the skill is deselected", () => {
    const container = renderFilteredExperience();

    clickFilterControl(container, "Go");
    clickFilterControl(container, "Go");

    expect(renderedCompanies(container)).toEqual(allCompanies);
  });

  it("shows every entry again once filters are cleared", () => {
    const container = renderFilteredExperience();

    clickFilterControl(container, "Go");
    clickFilterControl(container, "Clear filters");

    expect(renderedCompanies(container)).toEqual(allCompanies);
  });
});
