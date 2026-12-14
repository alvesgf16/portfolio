import { render, within } from "@testing-library/react";

import {
  contactDestination,
  resumeSections,
  stickyNavAnchorsFor,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import { visibleBulletTextsMissingFrom } from "@/components/shared/visible-bullet-texts-missing-from";

import Home from "@/app/page";

import { AdditionalEntry } from "@/types/domain/additional-entry";
import { EducationEntry } from "@/types/domain/education-entry";
import { ProjectEntry } from "@/types/domain/project-entry";
import { SkillGroup } from "@/types/domain/skill-group";
import { ResumeSection } from "@/types/ui/resume-section";
import { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

export function renderHome() {
  const { container } = render(<Home />);

  return container;
}

export function selectedProject() {
  const isSelected = (candidate: ProjectEntry) =>
    candidate.id === resume.selectedProjectId;
  const project = resume.projects.find(isSelected);

  if (project === undefined) {
    throw new Error(
      `No project matches selectedProjectId "${resume.selectedProjectId}"`,
    );
  }

  return project;
}

export function renderedProjectNames(container: HTMLElement): string[] {
  const projectSection = container.querySelector("#project");
  const toName = (heading: Element) => heading.textContent ?? "";

  return Array.from(projectSection?.querySelectorAll("h3") ?? []).map(toName);
}

export function unmountedSectionIds(container: HTMLElement): string[] {
  const isMissing = (section: ResumeSection) => {
    const sectionElement = container.querySelector(`section#${section.id}`);

    return sectionElement === null;
  };
  const toIds = (section: ResumeSection) => section.id;

  return resumeSections.filter(isMissing).map(toIds);
}

export function missingExperienceBullets(container: HTMLElement): string[] {
  const experienceSection = container.querySelector("#experience");

  return visibleBulletTextsMissingFrom(experienceSection, resume.experience);
}

export function renderedEducationInstitutions(
  container: HTMLElement,
): string[] {
  const headings = container.querySelectorAll("#education h3");
  const toText = (heading: Element) => heading.textContent ?? "";

  return [...headings].map(toText);
}

export function contentEducationInstitutions(): string[] {
  const toInstitution = (entry: EducationEntry) => entry.institution;

  return resume.education.map(toInstitution);
}

export function renderedSkillGroupLabels(container: HTMLElement): string[] {
  return visibleSkillGroupRows(container).map(visibleGroupLabelFrom);
}

export function contentSkillGroupLabels(): string[] {
  const toLabel = (group: SkillGroup) => group.label;

  return resume.skillGroups.map(toLabel);
}

export function missingSkillBadges(container: HTMLElement): string[] {
  const rows = visibleSkillGroupRows(container);
  const missingInGroup = (group: SkillGroup, index: number) => {
    const row = rows[index];
    const isMissing = (skill: string) => {
      if (skill.trim() === "" || row === undefined) {
        return true;
      }

      return !rowShowsVisibleSkillBadge(row, skill);
    };

    return group.skills.filter(isMissing);
  };

  return resume.skillGroups.flatMap(missingInGroup);
}

function visibleSkillGroupRows(container: HTMLElement): HTMLElement[] {
  const skillsSection = container.querySelector("#skills");

  if (!(skillsSection instanceof HTMLElement)) {
    return [];
  }

  const groupList = skillsSection.querySelector(":scope > ul");

  if (!(groupList instanceof HTMLElement)) {
    return [];
  }

  return [...groupList.children].filter(isVisibleSkillGroupRow);
}

function isVisibleSkillGroupRow(child: Element): child is HTMLElement {
  return (
    child instanceof HTMLElement &&
    child.tagName === "LI" &&
    isVisibleHtmlElement(child)
  );
}

function visibleGroupLabelFrom(row: HTMLElement): string {
  const heading = row.querySelector(":scope > h3");

  if (!(heading instanceof HTMLElement) || !isVisibleHtmlElement(heading)) {
    return "";
  }

  return visibleTextInSubtree(heading);
}

function rowShowsVisibleSkillBadge(row: HTMLElement, skill: string): boolean {
  const badgeList = row.querySelector(":scope > ul");
  const expected = normalizeVisibleText(skill);

  if (!(badgeList instanceof HTMLElement) || expected === "") {
    return false;
  }

  const isExactVisibleBadge = (badge: Element) =>
    badge instanceof HTMLElement &&
    isVisibleHtmlElement(badge) &&
    visibleTextInSubtree(badge) === expected;

  return [...badgeList.querySelectorAll(":scope > li")].some(
    isExactVisibleBadge,
  );
}

function visibleTextInSubtree(root: HTMLElement): string {
  const parts: string[] = [];

  const visit = (node: Node) => {
    if (node instanceof HTMLElement && !isVisibleHtmlElement(node)) {
      return;
    }

    if (node instanceof Element && !(node instanceof HTMLElement)) {
      return;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      parts.push(node.textContent ?? "");

      return;
    }

    for (const child of node.childNodes) {
      visit(child);
    }
  };

  visit(root);

  return normalizeVisibleText(parts.join(""));
}

function normalizeVisibleText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function missingVolunteerTitles(container: HTMLElement): string[] {
  const rows = visibleAdditionalRows(container);
  const missingTitleAt = (entry: AdditionalEntry, index: number) => {
    if (!("title" in entry)) {
      return [];
    }

    const { title } = entry;
    const row = rows[index];

    if (title.trim() === "" || row === undefined) {
      return [title];
    }

    return rowShowsVisibleTitle(row, title) ? [] : [title];
  };

  return resume.additional.flatMap(missingTitleAt);
}

function visibleAdditionalRows(container: HTMLElement): HTMLElement[] {
  const additional = container.querySelector("#additional");

  if (!(additional instanceof HTMLElement)) {
    return [];
  }

  return within(additional).queryAllByRole("listitem");
}

function rowShowsVisibleTitle(row: HTMLElement, title: string): boolean {
  const ownsTitle = (_content: string, element: Element | null) =>
    element !== null && elementOwnsTitleText(element, title);

  return within(row).queryAllByText(ownsTitle).some(isVisibleHtmlElement);
}

function elementOwnsTitleText(element: Element, title: string): boolean {
  return ownedTextFrom(element).includes(title);
}

function ownedTextFrom(element: Element): string {
  return Array.from(element.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent ?? "")
    .join("");
}

function isVisibleHtmlElement(element: Element): boolean {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
      contentVisibilityAuto: true,
    });
  }

  return isCssVisibleAlongAncestors(element);
}

function isCssVisibleAlongAncestors(element: HTMLElement): boolean {
  let current: HTMLElement | null = element;

  while (current !== null) {
    if (current.hasAttribute("hidden")) {
      return false;
    }

    const style = getComputedStyle(current);

    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.opacity === "0"
    ) {
      return false;
    }

    current = current.parentElement;
  }

  return true;
}

export function missingProjectBullets(container: HTMLElement): string[] {
  const projectSection = container.querySelector("#project");

  return visibleBulletTextsMissingFrom(projectSection, [selectedProject()]);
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
  const links = within(nav).getAllByRole("link");
  const isBroken = (anchor: StickyNavAnchor) => {
    const key = navLinkKey(anchor.label, anchor.href);
    const matches = links.filter((link) => linkKey(link) === key);

    return (
      matches.length !== 1 ||
      destinationForHref(anchor.href, container) === null
    );
  };
  const toHref = (anchor: StickyNavAnchor) => anchor.href;

  return expectedNavAnchors().filter(isBroken).map(toHref);
}

function unexpectedNavHrefs(nav: HTMLElement): string[] {
  const expectedKeys = expectedNavAnchors().map((anchor) =>
    navLinkKey(anchor.label, anchor.href),
  );
  const seen = new Map<string, number>();
  const isUnexpected = (link: HTMLElement) => {
    const key = linkKey(link);
    const count = (seen.get(key) ?? 0) + 1;

    seen.set(key, count);

    const expectedCount = expectedKeys.filter(
      (expected) => expected === key,
    ).length;

    return count > expectedCount;
  };
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";

  return within(nav).getAllByRole("link").filter(isUnexpected).map(toHref);
}

function expectedNavAnchors() {
  return stickyNavAnchorsFor(resumeSections);
}

function destinationForHref(href: string, container: HTMLElement) {
  if (href === `#${contactDestination.id}`) {
    return container.querySelector(`footer${href}`);
  }

  return container.querySelector(`section${href}`);
}

function navLinkKey(label: string, href: string) {
  return `${label}|${href}`;
}

function linkKey(link: HTMLElement) {
  const href = link.getAttribute("href") ?? "";
  const label = (link.textContent ?? "").replace(/\s+/g, " ").trim();

  return navLinkKey(label, href);
}
