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
  const [announcement, setAnnouncement] = useState("");
  const hiddenSectionIds = sectionIdsWithoutMatches(
    entriesBySectionId,
    selectedSkills,
  );
  const toggleSkill = (skill: string) => {
    const nextSkills = withSkillToggled(selectedSkills, skill);

    setSelectedSkills(nextSkills);
    setAnnouncement(filterAnnouncement(entriesBySectionId, nextSkills));
  };
  const clearSkills = () => {
    setSelectedSkills(noSkills);
    setAnnouncement(filterAnnouncement(entriesBySectionId, noSkills));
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
