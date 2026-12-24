import { FilteredResumeMain } from "@/components/layout/filtered-resume-main";
import {
  skillsSectionFixture,
  summarySectionFixture,
} from "@/components/layout/resume-main.harness";
import { renderWithSkillFilter } from "@/components/shared/skill-filter.harness";

const filterSkills = ["React", "Go", "Python"];

const entriesBySectionId = {
  skills: [{ technologies: ["React"] }],
  project: [{ technologies: ["Go"] }],
};

export function renderFilteredResumeMain() {
  return renderWithSkillFilter(
    <FilteredResumeMain
      sections={[summarySectionFixture, skillsSectionFixture]}
      sectionContent={{ summary: "Summary body", skills: "Skills body" }}
    />,
    filterSkills,
    entriesBySectionId,
  );
}

export function renderedSectionIds(container: HTMLElement): string[] {
  const toId = (section: Element) => section.id;

  return [...container.querySelectorAll("section")].map(toId);
}
