import { render, within } from "@testing-library/react";

import { SkillGroupsCarousel } from "@/components/skills/skill-groups-carousel";
import {
  languagesFixture,
  practicesFixture,
} from "@/components/skills/skill-groups-list.harness";

import type { SkillGroup } from "@/types/domain/skill-group";

export { languagesFixture, practicesFixture };

export const twoGroupFixtures: readonly SkillGroup[] = [
  languagesFixture,
  practicesFixture,
];

export function renderSkillGroupsCarousel(
  groups: readonly SkillGroup[] = twoGroupFixtures,
) {
  const { container } = render(<SkillGroupsCarousel groups={groups} />);

  return container;
}

export function groupTabLabels(container: HTMLElement): string[] {
  const toLabel = (tab: HTMLElement) => tab.textContent ?? "";

  return within(container).getAllByRole("button").map(toLabel);
}

export function visibleGroupHeading(container: HTMLElement, label: string) {
  return within(container).queryByRole("heading", { name: label });
}

export function visibleSkill(container: HTMLElement, skill: string) {
  return within(container).queryByText(skill);
}
