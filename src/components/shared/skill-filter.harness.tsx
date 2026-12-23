import { fireEvent, render, within } from "@testing-library/react";
import type { ReactNode } from "react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import type { EntriesBySectionId } from "@/types/domain/technology-stack";

type SkillTogglesProps = {
  skills: readonly string[];
};

type SkillToggleProps = {
  skill: string;
};

const CLEAR_LABEL = "Clear test filters";

export function renderWithSkillFilter(
  ui: ReactNode,
  skills: readonly string[],
  entriesBySectionId: EntriesBySectionId = {},
) {
  const { container } = render(
    <SkillFilterProvider entriesBySectionId={entriesBySectionId}>
      <SkillToggles skills={skills} />
      {ui}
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

function SkillToggles({ skills }: SkillTogglesProps) {
  const { clearSkills: clear } = useSkillFilter();
  const toToggle = (skill: string) => <SkillToggle key={skill} skill={skill} />;

  return (
    <div>
      {skills.map(toToggle)}
      <button type="button" onClick={clear}>
        {CLEAR_LABEL}
      </button>
    </div>
  );
}

function SkillToggle({ skill }: SkillToggleProps) {
  const { toggleSkill: toggle } = useSkillFilter();

  return (
    <button type="button" onClick={() => toggle(skill)}>
      {skill}
    </button>
  );
}
