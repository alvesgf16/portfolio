import { fireEvent, render, within } from "@testing-library/react";
import { vi } from "vitest";

import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsListOptions = {
  selectedSkills?: ReadonlySet<string>;
  onToggleSkill?: (skill: string) => void;
};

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
  {
    selectedSkills = new Set(),
    onToggleSkill = vi.fn(),
  }: SkillGroupsListOptions = {},
) {
  const { container } = render(
    <SkillGroupsList
      groups={groups}
      selectedSkills={selectedSkills}
      onToggleSkill={onToggleSkill}
    />,
  );

  return container;
}

export function skillToggleTypes(container: HTMLElement): (string | null)[] {
  const toType = (toggle: HTMLElement) => toggle.getAttribute("type");

  return skillToggles(container).map(toType);
}

export function clickEverySkillToggle(container: HTMLElement): void {
  skillToggles(container).forEach((toggle) => fireEvent.click(toggle));
}

function skillToggles(container: HTMLElement): HTMLElement[] {
  return within(container).queryAllByRole("button");
}

export function skillsInOrder(groups: readonly SkillGroup[]): string[] {
  return groups.flatMap((group) => group.skills);
}

export function pressedStateBySkill(
  container: HTMLElement,
): Record<string, string | null> {
  const toEntry = (toggle: HTMLElement) => [
    toggle.textContent ?? "",
    toggle.getAttribute("aria-pressed"),
  ];

  return Object.fromEntries(skillToggles(container).map(toEntry));
}

export function expectedPressedStateBySkill(
  groups: readonly SkillGroup[],
  selectedSkills: ReadonlySet<string>,
): Record<string, string> {
  const toEntry = (skill: string) => [skill, String(selectedSkills.has(skill))];

  return Object.fromEntries(skillsInOrder(groups).map(toEntry));
}

export function pressedSkills(container: HTMLElement): string[] {
  const pressedButtons = within(container).queryAllByRole("button", {
    pressed: true,
  });
  const toText = (button: HTMLElement) => button.textContent ?? "";

  return pressedButtons.map(toText);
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
