import { within } from "@testing-library/react";

import { FilteredResumeMain } from "@/components/layout/filtered-resume-main";
import { FilteredStickyNav } from "@/components/layout/filtered-sticky-nav";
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

const anchors = [
  { href: "#summary", label: "Summary" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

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

export function renderFilteredStickyNav() {
  return renderWithSkillFilter(
    <FilteredStickyNav anchors={anchors} />,
    filterSkills,
    entriesBySectionId,
  );
}

export function renderedSectionIds(container: HTMLElement): string[] {
  const toId = (section: Element) => section.id;

  return [...container.querySelectorAll("section")].map(toId);
}

export function navHrefs(container: HTMLElement): string[] {
  const nav = within(container).getByRole("navigation", { name: "Page" });
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";

  return within(nav).getAllByRole("link").map(toHref);
}
