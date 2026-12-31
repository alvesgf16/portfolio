"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

type SelectedCountRef = RefObject<number>;

export function useRestoreFocusWhenCleared(
  controlsRef: RefObject<HTMLElement | null>,
) {
  const { selectedSkills } = useSkillFilter();
  const previousCount = useRef(selectedSkills.size);

  useLayoutEffect(() => {
    restoreFocusIfCleared(previousCount, selectedSkills.size, controlsRef);
  }, [controlsRef, selectedSkills.size]);
}

function restoreFocusIfCleared(
  previousCount: SelectedCountRef,
  selectedCount: number,
  controlsRef: RefObject<HTMLElement | null>,
) {
  const selectionCleared = previousCount.current > 0 && selectedCount === 0;

  previousCount.current = selectedCount;

  if (selectionCleared && focusWasLost()) {
    firstSkillToggle(controlsRef.current)?.focus();
  }
}

function firstSkillToggle(
  controls: HTMLElement | null,
): HTMLButtonElement | null {
  const section = controls?.closest("section");

  return section?.querySelector("button[aria-pressed]") ?? null;
}

function focusWasLost(): boolean {
  return document.activeElement === document.body;
}
