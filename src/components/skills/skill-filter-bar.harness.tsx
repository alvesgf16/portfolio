import { fireEvent, render, within } from "@testing-library/react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { SkillFilterBar } from "@/components/skills/skill-filter-bar";
import {
  languagesFixture,
  practicesFixture,
  pressedSkills,
} from "@/components/skills/skill-groups-list.harness";

import type { SkillGroup } from "@/types/domain/skill-group";

export { languagesFixture, practicesFixture, pressedSkills };

export function renderSkillFilterBar(
  groups: readonly SkillGroup[] = [languagesFixture, practicesFixture],
) {
  const { container } = render(
    <SkillFilterProvider entriesBySectionId={{}}>
      <SkillFilterBar groups={groups} />
    </SkillFilterProvider>,
  );

  return container;
}

export function clickSkill(container: HTMLElement, skill: string) {
  fireEvent.click(within(container).getByRole("button", { name: skill }));
}

export function groupHeadings(container: HTMLElement): string[] {
  const toText = (heading: HTMLElement) => heading.textContent ?? "";

  return within(container).queryAllByRole("heading").map(toText);
}
