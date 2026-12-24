import { within } from "@testing-library/react";

import {
  experienceFixture,
  initechFixture,
} from "@/components/experience/experience-timeline.harness";
import { FilteredExperienceTimeline } from "@/components/experience/filtered-experience-timeline";
import { renderWithSkillFilter } from "@/components/shared/skill-filter.harness";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

const goFixture: ExperienceEntry = {
  ...initechFixture,
  technologies: ["Go"],
};

const filterSkills = ["React", "Go"];

export function renderFilteredExperience() {
  return renderWithSkillFilter(
    <FilteredExperienceTimeline entries={[experienceFixture, goFixture]} />,
    filterSkills,
  );
}

export function renderedCompanies(container: HTMLElement): string[] {
  const toName = (link: HTMLElement) => link.textContent ?? "";

  return within(container).queryAllByRole("link").map(toName);
}
