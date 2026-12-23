"use client";

import type { ReactNode } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup } from "@/types/domain/skill-group";

type SkillFilterBarProps = {
  groups: readonly SkillGroup[];
};

type FilterShellProps = {
  children: ReactNode;
};

type FilterHeaderProps = {
  hasSelection: boolean;
  onClear: () => void;
};

export function SkillFilterBar({ groups }: SkillFilterBarProps) {
  const { selectedSkills, toggleSkill, clearSkills } = useSkillFilter();

  return (
    groups.length > 0 && (
      <FilterShell>
        <FilterHeader
          hasSelection={selectedSkills.size > 0}
          onClear={clearSkills}
        />
        <SkillGroupsList
          groups={groups}
          selectedSkills={selectedSkills}
          onToggleSkill={toggleSkill}
        />
      </FilterShell>
    )
  );
}

function FilterShell({ children }: FilterShellProps) {
  return <div className="space-y-4">{children}</div>;
}

function FilterHeader({ hasSelection, onClear }: FilterHeaderProps) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <p className="text-muted text-small">
        Select skills to filter experience and projects.
      </p>
      {hasSelection && (
        <button
          type="button"
          className="text-muted text-small underline"
          onClick={onClear}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
