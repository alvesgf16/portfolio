import { render } from "@testing-library/react";

import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup } from "@/types/domain/skill-group";

type ExpectedToneGroupId =
  "languages" | "front-end" | "back-end-data" | "platforms-tools" | "practices";

const expectedToneByGroupId: Record<ExpectedToneGroupId, string> = {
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

export const unknownGroupFixture: SkillGroup = {
  id: "unknown-group",
  label: "Unknown",
  skills: ["Mystery"],
  evidenceIds: [],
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
  const { container } = render(<SkillGroupsList groups={groups} />);

  return container;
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

  return [...group.querySelectorAll("ul > li")].map(toClassName);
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
  const tokens = classTokens(className);

  return [backgroundTone(tokens), foregroundTone(tokens)]
    .filter(isDefined)
    .join(" ");
}

function classTokens(className: string): string[] {
  return className.split(/\s+/).filter(Boolean);
}

function backgroundTone(tokens: readonly string[]): string | undefined {
  const isBackground = (token: string) => token.startsWith("bg-badge-");

  return tokens.find(isBackground);
}

function foregroundTone(tokens: readonly string[]): string | undefined {
  const isForeground = (token: string) =>
    token.startsWith("text-badge-") && token.endsWith("-fg");

  return tokens.find(isForeground);
}

function isDefined(token: string | undefined): token is string {
  return token !== undefined;
}

export function expectedBadgeTonesByGroup(
  groups: readonly SkillGroup[],
): string[][] {
  return groups.map(toExpectedTonesForGroup);
}

function toExpectedTonesForGroup(group: SkillGroup): string[] {
  const toTone = () => expectedToneForGroupId(group.id);

  return group.skills.map(toTone);
}

function expectedToneForGroupId(groupId: string): string {
  if (!isExpectedToneGroupId(groupId)) {
    throw new Error(`Unknown skill group id: ${groupId}`);
  }

  return expectedToneByGroupId[groupId];
}

function isExpectedToneGroupId(
  groupId: string,
): groupId is ExpectedToneGroupId {
  return Object.hasOwn(expectedToneByGroupId, groupId);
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
