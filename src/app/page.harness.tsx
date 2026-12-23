import { fireEvent, render, within } from "@testing-library/react";

import {
  contactDestination,
  resumeSections,
  selectedProjectFor,
  stickyNavAnchorsFor,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import Home from "@/app/page";

import type { ResumeSection } from "@/types/ui/resume-section";
import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

export function renderHome() {
  const { container } = render(<Home />);

  return container;
}

export function unmountedSectionIds(container: HTMLElement): string[] {
  const isMissing = (section: ResumeSection) => {
    const sectionElement = container.querySelector(`section#${section.id}`);

    return sectionElement === null;
  };
  const toIds = (section: ResumeSection) => section.id;

  return resumeSections.filter(isMissing).map(toIds);
}

export function selectedProjectHeadingIn(container: HTMLElement) {
  return within(sectionIn(container, "project")).getByRole("heading", {
    name: selectedProject().name,
  });
}

function selectedProject() {
  const project = selectedProjectFor(resume);

  if (project === undefined) {
    throw new Error(
      `No project matches selectedProjectId "${resume.selectedProjectId}"`,
    );
  }

  return project;
}

export function selectSkillOnlyInSelectedProject(container: HTMLElement) {
  const skillsSection = sectionIn(container, "skills");

  fireEvent.click(
    within(skillsSection).getByRole("button", {
      name: skillOnlyInSelectedProject(),
    }),
  );
}

export function navLinkTo(container: HTMLElement, href: string) {
  const nav = within(container).getByRole("navigation", { name: "Page" });

  return nav.querySelector(`a[href="${href}"]`);
}

function skillOnlyInSelectedProject(): string {
  const experienceSkills = new Set(
    resume.experience.flatMap((entry) => entry.technologies),
  );
  const skill = selectedProject().technologies.find(
    (technology) =>
      !experienceSkills.has(technology) && isOfferedSkill(technology),
  );

  if (skill === undefined) {
    throw new Error("No skill is used by the selected project alone");
  }

  return skill;
}

function isOfferedSkill(skill: string): boolean {
  return resume.skillGroups.some((group) => group.skills.includes(skill));
}

function sectionIn(container: HTMLElement, id: string): HTMLElement {
  const section = container.querySelector(`section#${id}`);

  if (!(section instanceof HTMLElement)) {
    throw new Error(`Missing ${id} section`);
  }

  return section;
}

export function unlinkedNavHrefs(container: HTMLElement): string[] {
  const nav = within(container).getByRole("navigation", { name: "Page" });

  return [
    ...brokenExpectedNavHrefs(nav, container),
    ...unexpectedNavHrefs(nav),
  ];
}

function brokenExpectedNavHrefs(
  nav: HTMLElement,
  container: HTMLElement,
): string[] {
  const isBroken = (anchor: StickyNavAnchor) => {
    return (
      !hasExactlyOneMatchingLink(anchor, nav) ||
      destinationForHref(anchor.href, container) === null
    );
  };
  const toHref = (anchor: StickyNavAnchor) => anchor.href;

  return expectedNavAnchors().filter(isBroken).map(toHref);
}

function expectedNavAnchors() {
  return stickyNavAnchorsFor(resumeSections);
}

function hasExactlyOneMatchingLink(anchor: StickyNavAnchor, nav: HTMLElement) {
  const links = within(nav).getAllByRole("link");
  const key = navLinkKey(anchor.label, anchor.href);
  const matchesAnchorKey = (link: HTMLElement) => linkKey(link) === key;
  const matches = links.filter(matchesAnchorKey);

  return matches.length === 1;
}

function destinationForHref(href: string, container: HTMLElement) {
  return href === `#${contactDestination.id}`
    ? container.querySelector(`footer${href}`)
    : container.querySelector(`section${href}`);
}

function unexpectedNavHrefs(nav: HTMLElement): string[] {
  const seen = new Map<string, number>();
  const isUnexpected = (link: HTMLElement) =>
    linkExceedsExpectedCount(link, seen);
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";

  return within(nav).getAllByRole("link").filter(isUnexpected).map(toHref);
}

function linkExceedsExpectedCount(
  link: HTMLElement,
  seen: Map<string, number>,
): boolean {
  const key = linkKey(link);
  const count = (seen.get(key) ?? 0) + 1;

  seen.set(key, count);

  return count > expectedCountFor(key);
}

function linkKey(link: HTMLElement) {
  const href = link.getAttribute("href") ?? "";
  const label = (link.textContent ?? "").replace(/\s+/g, " ").trim();

  return navLinkKey(label, href);
}

function navLinkKey(label: string, href: string) {
  return `${label}|${href}`;
}

function expectedCountFor(key: string): number {
  const toExpectedKey = (anchor: StickyNavAnchor) =>
    navLinkKey(anchor.label, anchor.href);
  const matchesKey = (expected: string) => expected === key;

  return expectedNavAnchors().map(toExpectedKey).filter(matchesKey).length;
}
