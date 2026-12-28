"use client";

import { use } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

const noHiddenSections: ReadonlySet<string> = new Set();

export function useHiddenSectionIds(): ReadonlySet<string> {
  return use(SkillFilterContext)?.hiddenSectionIds ?? noHiddenSections;
}
