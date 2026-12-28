"use client";

import type { ReactNode } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import { FilterHint } from "@/components/skills/filter-hint";

type ControlsRowProps = {
  children: ReactNode;
};

type ClearFiltersButtonProps = {
  onClear: () => void;
};

export function SkillFilterControls() {
  const { selectedSkills, clearSkills } = useSkillFilter();

  return (
    <ControlsRow>
      <FilterHint />
      {selectedSkills.size > 0 && <ClearFiltersButton onClear={clearSkills} />}
    </ControlsRow>
  );
}

function ControlsRow({ children }: ControlsRowProps) {
  return (
    <div className="screen-only flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
      {children}
    </div>
  );
}

function ClearFiltersButton({ onClear }: ClearFiltersButtonProps) {
  return (
    <button
      type="button"
      className="text-muted text-small underline"
      onClick={onClear}
    >
      Clear filters
    </button>
  );
}
