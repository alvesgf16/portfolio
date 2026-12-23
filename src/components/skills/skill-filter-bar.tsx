"use client";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup } from "@/types/domain/skill-group";

type SkillFilterBarProps = {
  groups: readonly SkillGroup[];
};

export function SkillFilterBar({ groups }: SkillFilterBarProps) {
  const { selectedSkills, toggleSkill } = useSkillFilter();

  return (
    groups.length > 0 && (
      <SkillGroupsList
        groups={groups}
        selectedSkills={selectedSkills}
        onToggleSkill={toggleSkill}
      />
    )
  );
}
