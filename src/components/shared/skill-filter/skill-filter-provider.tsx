"use client";

import { type ReactNode, useState } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

import { sectionIdsWithoutMatches } from "@/lib/section-ids-without-matches";
import { withSkillToggled } from "@/lib/with-skill-toggled";

type SkillFilterProviderProps = {
  entriesBySectionId?: Parameters<typeof sectionIdsWithoutMatches>[0];
  children: ReactNode;
};

const noSkills: ReadonlySet<string> = new Set();

export function SkillFilterProvider(props: SkillFilterProviderProps) {
  const { children, entriesBySectionId = {} } = props;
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
