import { fireEvent, render } from "@testing-library/react";
import { expect } from "vitest";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SelectedSkillsProbeProps = {
  onSelectedSkills: (skills: readonly string[]) => void;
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

const providerSkillsByContainer = new WeakMap<
  HTMLElement,
  () => readonly string[]
>();

export function renderSkillGroupsList(
  groups: readonly SkillGroup[] = [languagesFixture],
) {
  let selectedSkills: readonly string[] = [];
  const rememberSelectedSkills = (skills: readonly string[]) => {
    selectedSkills = skills;
  };
  const { container } = render(
    <SkillFilterProvider>
      <SelectedSkillsProbe onSelectedSkills={rememberSelectedSkills} />
      <SkillGroupsList groups={groups} />
    </SkillFilterProvider>,
  );

  providerSkillsByContainer.set(container, () => selectedSkills);

  return container;
}

function SelectedSkillsProbe({ onSelectedSkills }: SelectedSkillsProbeProps) {
  const { selectedSkills } = useSkillFilter();

  onSelectedSkills([...selectedSkills]);

  return null;
}

export function providerSelectedSkills(container: HTMLElement): string[] {
  const readSelectedSkills = providerSkillsByContainer.get(container);

  if (readSelectedSkills === undefined) {
    throw new Error("Missing skill filter probe");
  }

  return [...readSelectedSkills()];
}

export function skillsInOrder(groups: readonly SkillGroup[]): string[] {
  return groups.flatMap((group) => group.skills);
}

function skillToggleButtons(container: HTMLElement): HTMLButtonElement[] {
  return [...container.querySelectorAll("button")];
}

export function skillToggleLabels(container: HTMLElement): string[] {
  return skillToggleButtons(container).map(textOf);
}

export function skillTogglesAreNativeButtons(container: HTMLElement): boolean {
  const toggles = skillToggleButtons(container);

  return (
    toggles.length > 0 &&
    toggles.every((toggle) => toggle.getAttribute("type") === "button")
  );
}

export function pressedSkills(container: HTMLElement): string[] {
  return skillToggleButtons(container)
    .filter((toggle) => toggle.getAttribute("aria-pressed") === "true")
    .map(textOf);
}

export function printHiddenSkills(container: HTMLElement): string[] {
  return skillLabelsMatchingPrintHidden(container, true);
}

export function skillsKeptForPrint(container: HTMLElement): string[] {
  return skillLabelsMatchingPrintHidden(container, false);
}

export function printHiddenGroupLabels(container: HTMLElement): string[] {
  return groupLabelsMatchingPrintHidden(container, true);
}

export function groupLabelsKeptForPrint(container: HTMLElement): string[] {
  return groupLabelsMatchingPrintHidden(container, false);
}

function skillLabelsMatchingPrintHidden(
  container: HTMLElement,
  printHidden: boolean,
): string[] {
  const matches = (toggle: HTMLButtonElement) =>
    (toggle.closest(".print-hidden") !== null) === printHidden;

  return skillToggleButtons(container).filter(matches).map(visibleSkillLabel);
}

function groupLabelsMatchingPrintHidden(
  container: HTMLElement,
  printHidden: boolean,
): string[] {
  const matches = (row: Element) =>
    row.classList.contains("print-hidden") === printHidden;

  return [...container.querySelectorAll(":scope > ul > li")]
    .filter(matches)
    .map(visibleGroupLabel);
}

function visibleSkillLabel(toggle: HTMLButtonElement): string {
  expect(toggle).toBeVisible();

  return toggle.textContent ?? "";
}

function visibleGroupLabel(row: Element): string {
  const heading = row.querySelector("h3");

  if (!(heading instanceof HTMLElement)) {
    throw new Error("Missing skill group heading");
  }

  expect(heading).toBeVisible();

  return heading.textContent ?? "";
}

export function clickSkills(container: HTMLElement, skills: readonly string[]) {
  const click = (skill: string) =>
    fireEvent.click(skillToggle(container, skill));

  skills.forEach(click);
}

function skillToggle(container: HTMLElement, skill: string): HTMLButtonElement {
  const match = skillToggleButtons(container).find(
    (toggle) => textOf(toggle) === skill,
  );

  if (match === undefined) {
    throw new Error(`Missing skill toggle: ${skill}`);
  }

  return match;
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

export function logoComputedColours(container: HTMLElement): string[] {
  return renderedLogos(container).map(renderedLogoColour);
}

export function badgeComputedColoursForLogos(container: HTMLElement): string[] {
  return renderedLogos(container).map((logo) =>
    computedColour(badgeForLogo(logo)),
  );
}

export function logoBrandColours(container: HTMLElement): string[] {
  return renderedLogos(container).map(brandColourOf);
}

export function logoColoursOnHover(container: HTMLElement): string[] {
  return renderedLogos(container).map(colourWhileHovered);
}

export function logoColoursOnFocus(container: HTMLElement): string[] {
  return renderedLogos(container).map(colourWhileFocused);
}

function colourWhileHovered(logo: SVGSVGElement): string {
  const badge = badgeForLogo(logo);

  badge.setAttribute("data-hovered", "");

  const colour = renderedLogoColour(logo);

  badge.removeAttribute("data-hovered");

  return colour;
}

function colourWhileFocused(logo: SVGSVGElement): string {
  const badge = badgeForLogo(logo);

  badge.focus();

  const colour = renderedLogoColour(logo);

  badge.blur();

  return colour;
}

function brandColourOf(logo: SVGSVGElement): string {
  return computedColourFromValue(logo.style.getPropertyValue("--brand-color"));
}

function computedColourFromValue(value: string): string {
  const probe = document.createElement("span");

  probe.style.color = value;
  document.body.append(probe);

  const colour = computedColour(probe);

  probe.remove();

  return colour;
}

function renderedLogoColour(logo: SVGSVGElement): string {
  const style = getComputedStyle(logo);

  return resolvedFill(style.fill, style.color);
}

function resolvedFill(fill: string, color: string): string {
  return fill === "currentcolor" ? color : fill;
}

function computedColour(element: Element): string {
  return getComputedStyle(element).color;
}

function badgeForLogo(logo: SVGSVGElement): HTMLButtonElement {
  const badge = logo.parentElement;

  if (!(badge instanceof HTMLButtonElement)) {
    throw new Error("Missing skill badge for logo");
  }

  return badge;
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
