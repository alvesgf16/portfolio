import { fireEvent, render, within } from "@testing-library/react";
import type { ReactNode } from "react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import type { EntriesBySectionId } from "@/types/domain/technology-stack";

type SkillToggleProps = {
  skill: string;
};

export function renderWithSkillFilter(
  ui: ReactNode,
  skills: readonly string[],
  entriesBySectionId?: EntriesBySectionId,
) {
  const toToggle = (skill: string) => <SkillToggle key={skill} skill={skill} />;
  const { container } = render(
    <SkillFilterProvider entriesBySectionId={entriesBySectionId}>
      {skills.map(toToggle)}
      {ui}
    </SkillFilterProvider>,
  );

  return container;
}

export function toggleSkill(container: HTMLElement, skill: string) {
  fireEvent.click(within(container).getByRole("button", { name: skill }));
}

function SkillToggle({ skill }: SkillToggleProps) {
  const { toggleSkill: toggle } = useSkillFilter();

  return (
    <button type="button" onClick={() => toggle(skill)}>
      {skill}
    </button>
  );
}
