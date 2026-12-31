"use client";

import { type ReactNode, type Ref, useRef } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import { FilterHint } from "@/components/skills/filter-hint";
import { useRestoreFocusWhenCleared } from "@/components/skills/use-restore-focus-when-cleared";

type ControlsRowProps = {
  children: ReactNode;
  rowRef: Ref<HTMLDivElement>;
};

type ClearFiltersButtonProps = {
  onClear: () => void;
};

type FilterLiveRegionProps = {
  announcement: string;
};

export function SkillFilterControls() {
  const { selectedSkills, announcement, clearSkills } = useSkillFilter();
  const controlsRef = useRef<HTMLDivElement>(null);

  useRestoreFocusWhenCleared(controlsRef);

  return (
    <ControlsRow rowRef={controlsRef}>
      <FilterHint />
      {selectedSkills.size > 0 && <ClearFiltersButton onClear={clearSkills} />}
      <FilterLiveRegion announcement={announcement} />
    </ControlsRow>
  );
}

function ControlsRow({ children, rowRef }: ControlsRowProps) {
  return (
    <div
      ref={rowRef}
      className="screen-only flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2"
    >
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

function FilterLiveRegion({ announcement }: FilterLiveRegionProps) {
  return (
    <p className="sr-only" role="status" aria-live="polite">
      {announcement}
    </p>
  );
}
