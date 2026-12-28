import { fireEvent, render, within } from "@testing-library/react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { SkillFilterControls } from "@/components/skills/skill-filter-controls";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup } from "@/types/domain/skill-group";

const CLEAR_LABEL = "Clear filters";

export function renderWithSkillFilter(skills: readonly string[]) {
  const group: SkillGroup = {
    id: "languages",
    label: "Filter skills",
    skills,
    evidenceIds: [],
  };
  const { container } = render(
    <SkillFilterProvider>
      <SkillGroupsList groups={[group]} />
      <SkillFilterControls />
    </SkillFilterProvider>,
  );

  return container;
}

export function toggleSkill(container: HTMLElement, skill: string) {
  fireEvent.click(within(container).getByRole("button", { name: skill }));
}

export function clearSkills(container: HTMLElement) {
  fireEvent.click(within(container).getByRole("button", { name: CLEAR_LABEL }));
}

export function clearButtonIn(container: HTMLElement) {
  return within(container).queryByRole("button", { name: CLEAR_LABEL });
}

export function isScreenOnly(control: Element | null): boolean {
  return control?.closest(".screen-only") != null;
}
