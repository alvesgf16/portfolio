import { fireEvent, render, within } from "@testing-library/react";

import {
  experienceFixture,
  initechFixture,
} from "@/components/experience/experience-timeline.harness";
import { FilteredExperienceTimeline } from "@/components/experience/filtered-experience-timeline";
import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

const entries = [
  experienceFixture,
  { ...initechFixture, technologies: ["Go"] },
];

export function renderFilteredExperience() {
  const { container } = render(
    <SkillFilterProvider>
      <FilterControls />
      <FilteredExperienceTimeline entries={entries} />
    </SkillFilterProvider>,
  );

  return container;
}

export function clickFilterControl(container: HTMLElement, name: string) {
  fireEvent.click(within(container).getByRole("button", { name }));
}

export function renderedCompanies(container: HTMLElement): string[] {
  const toName = (link: HTMLElement) => link.textContent ?? "";

  return within(container).queryAllByRole("link").map(toName);
}

function FilterControls() {
  const { toggleSkill, clearSkills } = useSkillFilter();
  const toToggle = (skill: string) => (
    <button key={skill} type="button" onClick={() => toggleSkill(skill)}>
      {skill}
    </button>
  );

  return (
    <>
      {["React", "Go"].map(toToggle)}
      <button type="button" onClick={clearSkills}>
        Clear filters
      </button>
    </>
  );
}
