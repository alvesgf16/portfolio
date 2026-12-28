import {
  getNodeText,
  isInaccessible,
  render,
  within,
} from "@testing-library/react";
import { expect } from "vitest";

import {
  contactDestination,
  resumeSections,
  selectedProjectFor,
  stickyNavAnchorsFor,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import Home from "@/app/page";

import type { SkillGroup } from "@/types/domain/skill-group";
import type { ResumeSection } from "@/types/ui/resume-section";
import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

type SkillGroupElements = {
  heading: HTMLElement;
  skills: HTMLElement[];
};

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

export function offeredSkillGroups(
  container: HTMLElement,
): Pick<SkillGroup, "label" | "skills">[] {
  const section = sectionIn(container, "skills");
  const header = skillsHeader(section);
  const isSkillList = (child: Element) => child !== header;
  const groups = [...section.children]
    .filter(isSkillList)
    .flatMap(skillGroupsInList);
  const toGroup = ({ heading, skills }: SkillGroupElements) => ({
    label: visibleOwnedText(heading),
    skills: skills.map(visibleOwnedText),
  });

  ensureSkillsContentIsCollected(section, groups);

  return groups.map(toGroup);
}

function skillsHeader(section: HTMLElement): HTMLElement {
  const heading = within(section).getByRole("heading", { level: 2 });
  const header = heading.parentElement;

  if (header === null || header === section) {
    throw new Error("Missing skills section header");
  }

  return header;
}

function skillGroupsInList(list: Element): SkillGroupElements[] {
  if (list.tagName !== "UL") {
    throw new Error(`Unexpected skills content: ${list.outerHTML}`);
  }

  return [...list.children].map(skillGroupElements);
}

function skillGroupElements(row: Element): SkillGroupElements {
  if (!(row instanceof HTMLLIElement)) {
    throw new Error(`Unexpected skill group: ${row.outerHTML}`);
  }

  const heading = within(row).getByRole("heading", { level: 3 });
  const skills = [...row.querySelectorAll("li")].map(skillToggleIn);

  if (skills.length === 0) {
    throw new Error(`Empty skill group: ${row.outerHTML}`);
  }

  return { heading, skills };
}

function skillToggleIn(item: HTMLElement): HTMLElement {
  const toggle = within(item).getByRole("button", { hidden: true });
  const pressed = toggle.getAttribute("aria-pressed");

  if (pressed !== "true" && pressed !== "false") {
    throw new Error(`Skill is not a toggle: ${toggle.outerHTML}`);
  }

  return toggle;
}

function ensureSkillsContentIsCollected(
  section: HTMLElement,
  groups: readonly SkillGroupElements[],
): void {
  const header = skillsHeader(section);
  const owners = new Set<Node>(
    groups.flatMap(({ heading, skills }) => [heading, ...skills]),
  );
  const isUncollectedText = (node: Node) =>
    (node.textContent ?? "").trim() !== "" &&
    !header.contains(node) &&
    (node.parentNode === null || !owners.has(node.parentNode));
  const isUncollectedControl = (control: Element) =>
    !header.contains(control) && !owners.has(control);
  const uncollected = [
    ...textNodesIn(section).filter(isUncollectedText),
    ...[
      ...section.querySelectorAll(
        'button, a, input, select, textarea, [role="button"], [role="link"], [aria-pressed]',
      ),
    ].filter(isUncollectedControl),
  ];

  if (uncollected.length > 0) {
    const toText = (node: Node) => node.textContent ?? "";

    throw new Error(
      `Uncollected skills content: ${uncollected.map(toText).join(", ")}`,
    );
  }
}

function textNodesIn(root: Node): Node[] {
  const collect = (node: Node): Node[] =>
    node.nodeType === Node.TEXT_NODE ? [node] : textNodesIn(node);

  return [...root.childNodes].flatMap(collect);
}

function visibleOwnedText(element: HTMLElement): string {
  expect(element).toBeVisible();

  if (isInaccessible(element)) {
    throw new Error(`Inaccessible skills content: ${element.outerHTML}`);
  }

  const text = getNodeText(element).replace(/\s+/g, " ").trim();

  if (text === "") {
    throw new Error(`Missing owned text: ${element.outerHTML}`);
  }

  expect(element).toHaveAccessibleName(text);

  return text;
}

export function backedSkillGroups() {
  const backedSkills = new Set(
    [...resume.experience, selectedProject()].flatMap(
      (entry) => entry.technologies,
    ),
  );
  const toBackedGroup = (group: SkillGroup) => ({
    label: group.label,
    skills: group.skills.filter((skill) => backedSkills.has(skill)),
  });

  return resume.skillGroups
    .map(toBackedGroup)
    .filter((group) => group.skills.length > 0);
}

function sectionIn(container: HTMLElement, id: string): HTMLElement {
  const section = container.querySelector(`section#${id}`);

  if (!(section instanceof HTMLElement)) {
    throw new Error(`Missing ${id} section`);
  }

  return section;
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
