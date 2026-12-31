"use client";

import { type ReactNode, useState } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

import { filterAnnouncement } from "@/lib/filter-announcement";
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
  const [hasFilterChange, setHasFilterChange] = useState(false);
  const hiddenSectionIds = sectionIdsWithoutMatches(
    entriesBySectionId,
    selectedSkills,
  );
  const announcement = hasFilterChange
    ? filterAnnouncement(entriesBySectionId, selectedSkills)
    : "";
  const toggleSkill = (skill: string) => {
    setSelectedSkills((current) => withSkillToggled(current, skill));
    setHasFilterChange(true);
  };
  const clearSkills = () => {
    setSelectedSkills(noSkills);
    setHasFilterChange(true);
  };

  return (
    <SkillFilterContext
      value={{
        selectedSkills,
        hiddenSectionIds,
        announcement,
        toggleSkill,
        clearSkills,
      }}
    >
      {children}
    </SkillFilterContext>
  );
}
