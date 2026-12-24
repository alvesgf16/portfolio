"use client";

import { type ReactNode, useState } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

import { sectionIdsWithoutMatches } from "@/lib/section-ids-without-matches";
import { withSkillToggled } from "@/lib/with-skill-toggled";

import type { EntriesBySectionId } from "@/types/domain/technology-stack";

type SkillFilterProviderProps = {
  /** Sections listed here are hidden while none of their entries match the selection. */
  entriesBySectionId?: EntriesBySectionId;
  children: ReactNode;
};

const noSkills: ReadonlySet<string> = new Set();

export function SkillFilterProvider({
  entriesBySectionId = {},
  children,
}: SkillFilterProviderProps) {
  const [selectedSkills, setSelectedSkills] = useState(noSkills);
  const hiddenSectionIds = sectionIdsWithoutMatches(
    entriesBySectionId,
    selectedSkills,
  );
  const toggleSkill = (skill: string) => {
    setSelectedSkills((current) => withSkillToggled(current, skill));
  };
  const clearSkills = () => {
    setSelectedSkills(noSkills);
  };

  return (
    <SkillFilterContext
      value={{ selectedSkills, hiddenSectionIds, toggleSkill, clearSkills }}
    >
      {children}
    </SkillFilterContext>
  );
}
