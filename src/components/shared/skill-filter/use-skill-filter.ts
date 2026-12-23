"use client";

import { use } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

import type { SkillFilter } from "@/types/ui/skill-filter";

export function useSkillFilter(): SkillFilter {
  const skillFilter = use(SkillFilterContext);

  if (skillFilter === undefined) {
    throw new Error("useSkillFilter must be used inside SkillFilterProvider");
  }

  return skillFilter;
}
