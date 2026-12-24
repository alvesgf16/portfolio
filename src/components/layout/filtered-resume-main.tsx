"use client";

import type { ComponentProps } from "react";

import { ResumeMain } from "@/components/layout/resume-main";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import type { ResumeSection } from "@/types/ui/resume-section";

type FilteredResumeMainProps<SectionId extends string> = ComponentProps<
  typeof ResumeMain<SectionId>
>;

export function FilteredResumeMain<SectionId extends string>({
  sections,
  ...sectionSlots
}: FilteredResumeMainProps<SectionId>) {
  const { hiddenSectionIds } = useSkillFilter();
  const isShown = (section: ResumeSection<SectionId>) =>
    !hiddenSectionIds.has(section.id);

  return <ResumeMain sections={sections.filter(isShown)} {...sectionSlots} />;
}
