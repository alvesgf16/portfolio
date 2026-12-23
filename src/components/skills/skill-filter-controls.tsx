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
      <FilterHintText />
      {selectedSkills.size > 0 && <ClearFiltersButton onClear={clearSkills} />}
    </ControlsRow>
  );
}

function ControlsRow({ children }: ControlsRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">{children}</div>
  );
}

function FilterHintText() {
  return (
    <p className="text-muted text-small">
      Select skills to filter experience and projects.
    </p>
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
