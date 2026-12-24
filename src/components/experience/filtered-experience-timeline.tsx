"use client";

import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

type FilteredExperienceTimelineProps = {
  entries: readonly ExperienceEntry[];
};

export function FilteredExperienceTimeline({
  entries,
}: FilteredExperienceTimelineProps) {
  const { selectedSkills } = useSkillFilter();
  const usesSelectedSkill = (entry: ExperienceEntry) =>
    usesAnySelectedSkill(entry, selectedSkills);

  return <ExperienceTimeline entries={entries.filter(usesSelectedSkill)} />;
}
