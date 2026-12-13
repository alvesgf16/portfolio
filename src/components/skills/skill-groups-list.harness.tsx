import { render } from "@testing-library/react";

import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup } from "@/types/domain/skill-group";

export const languagesFixture: SkillGroup = {
  id: "languages",
  label: "Languages",
  skills: ["TypeScript", "JavaScript"],
  evidenceIds: ["neo", "scuba"],
};

export const practicesFixture: SkillGroup = {
  id: "practices",
  label: "Practices",
  skills: ["Code reviews", "Debugging"],
  evidenceIds: ["neo"],
};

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
