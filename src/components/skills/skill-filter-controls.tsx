"use client";

import type { ReactNode } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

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
      {selectedSkills.size > 0 && <ClearFiltersButton onClear={clearSkills} />}
    </ControlsRow>
  );
}

function ControlsRow({ children }: ControlsRowProps) {
  return (
    <div className="flex flex-1 items-center justify-end gap-4">{children}</div>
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
