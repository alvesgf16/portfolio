import { fireEvent, render, within } from "@testing-library/react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

const expectedToneByGroupId: Record<SkillGroupId, string> = {
  languages: "bg-badge-languages text-badge-languages-fg",
  "front-end": "bg-badge-frontend text-badge-frontend-fg",
  "back-end-data": "bg-badge-backend text-badge-backend-fg",
  "platforms-tools": "bg-badge-platforms text-badge-platforms-fg",
  practices: "bg-badge-practices text-badge-practices-fg",
};

export const languagesFixture: SkillGroup = {
  id: "languages",
  label: "Languages",
  skills: ["TypeScript", "JavaScript"],
  evidenceIds: ["neo", "scuba"],
};

const frontEndFixture: SkillGroup = {
  id: "front-end",
  label: "Front-end",
  skills: ["React", "Next.js"],
  evidenceIds: ["neo", "scuba"],
};

const backEndDataFixture: SkillGroup = {
  id: "back-end-data",
  label: "Back-end & data",
  skills: ["Node.js", "Express"],
  evidenceIds: ["scuba", "neo"],
};

const platformsToolsFixture: SkillGroup = {
  id: "platforms-tools",
  label: "Platforms & tools",
  skills: ["Git", "Docker"],
  evidenceIds: ["neo", "scuba"],
};

export const practicesFixture: SkillGroup = {
  id: "practices",
  label: "Practices",
  skills: ["Code reviews", "Debugging"],
  evidenceIds: ["neo"],
};

export const allGroupFixtures: readonly SkillGroup[] = [
  languagesFixture,
  frontEndFixture,
  backEndDataFixture,
  platformsToolsFixture,
  practicesFixture,
];

export function renderSkillGroupsList(
  groups: readonly SkillGroup[] = [languagesFixture],
) {
  const { container } = render(
    <SkillFilterProvider>
      <SkillGroupsList groups={groups} />
    </SkillFilterProvider>,
  );

  return container;
}

export function skillsInOrder(groups: readonly SkillGroup[]): string[] {
  return groups.flatMap((group) => group.skills);
}

export function skillToggleLabels(container: HTMLElement): string[] {
  return within(container).queryAllByRole("button").map(textOf);
}

export function pressedSkills(container: HTMLElement): string[] {
  return within(container)
    .queryAllByRole("button", { pressed: true })
    .map(textOf);
}

export function clickSkills(container: HTMLElement, skills: readonly string[]) {
  const click = (skill: string) =>
    fireEvent.click(within(container).getByRole("button", { name: skill }));

  skills.forEach(click);
}

function textOf(element: Element): string {
  return element.textContent ?? "";
}

export function renderedGroupLabels(container: HTMLElement): string[] {
  const toText = (heading: Element) => heading.textContent ?? "";

  return [...container.querySelectorAll(":scope > ul > li > h3")].map(toText);
}

export function renderedBadgesInFirstGroup(container: HTMLElement): string[] {
  const firstGroup = container.querySelector(":scope > ul > li");
  const toText = (badge: Element) => badge.textContent ?? "";

  return [...(firstGroup?.querySelectorAll("ul > li") ?? [])].map(toText);
}

export function skillsWithLogo(container: HTMLElement): string[] {
  const toText = (badge: Element) => badge.textContent ?? "";

  return renderedBadges(container)
    .filter((badge) => badge.querySelector("svg") !== null)
    .map(toText);
}

export function renderedLogos(container: HTMLElement): SVGSVGElement[] {
  return [
    ...container.querySelectorAll<SVGSVGElement>(
      "ul > li > ul > li > button > svg",
    ),
  ];
}

function renderedBadges(container: HTMLElement): Element[] {
  return [...container.querySelectorAll("ul > li > ul > li")];
}

export function badgeTonesByGroup(
  container: HTMLElement,
  groups: readonly SkillGroup[],
): string[][] {
  const toBadgeTones = ({ label }: SkillGroup) =>
    badgeClassNamesForGroup(container, label).map(toToneClasses);

  return groups.map(toBadgeTones);
}

function badgeClassNamesForGroup(
  container: HTMLElement,
  groupLabel: string,
): string[] {
  const group = groupRowByLabel(container, groupLabel);
  const toClassName = (badge: Element) => badge.className;

  return [...group.querySelectorAll("ul > li > button")].map(toClassName);
}

function groupRowByLabel(container: HTMLElement, groupLabel: string): Element {
  const rows = container.querySelectorAll(":scope > ul > li");
  const matchesLabel = (row: Element) =>
    row.querySelector("h3")?.textContent === groupLabel;
  const matchingRow = [...rows].find(matchesLabel);

  if (matchingRow === undefined) {
    throw new Error(`Missing skill group row: ${groupLabel}`);
  }

  return matchingRow;
}

function toToneClasses(className: string): string {
  return classTokens(className).filter(isBadgeToneToken).sort().join(" ");
}

function classTokens(className: string): string[] {
  return className.split(/\s+/).filter(Boolean);
}

function isBadgeToneToken(token: string): boolean {
  return (
    token.startsWith("bg-badge-") ||
    (token.startsWith("text-badge-") && token.endsWith("-fg"))
  );
}

export function expectedBadgeTonesByGroup(
  groups: readonly SkillGroup[],
): string[][] {
  return groups.map(toExpectedTonesForGroup);
}

function toExpectedTonesForGroup(group: SkillGroup): string[] {
  const toTone = () => toToneClasses(expectedToneByGroupId[group.id]);

  return group.skills.map(toTone);
}

export function everyBadgeListWraps(
  container: HTMLElement,
  groups: readonly SkillGroup[],
): boolean {
  const wraps = (group: SkillGroup) =>
    badgeListClassNameForGroup(container, group.label).includes("flex-wrap");

  return groups.every(wraps);
}

function badgeListClassNameForGroup(
  container: HTMLElement,
  groupLabel: string,
): string {
  const group = groupRowByLabel(container, groupLabel);
  const badgeList = group.querySelector("ul");

  return badgeList?.className ?? "";
}
