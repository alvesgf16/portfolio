"use client";

import type { ReactNode } from "react";

import { ResumeMain } from "@/components/layout/resume-main";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import type { ResumeSection } from "@/types/ui/resume-section";

type FilteredResumeMainProps<SectionId extends string> = {
  sections: readonly ResumeSection<SectionId>[];
  sectionContent: Readonly<Record<SectionId, ReactNode>>;
};

export function FilteredResumeMain<SectionId extends string>({
  sections,
  sectionContent,
}: FilteredResumeMainProps<SectionId>) {
  const { hiddenSectionIds } = useSkillFilter();
  const isShown = (section: ResumeSection<SectionId>) =>
    !hiddenSectionIds.has(section.id);

  return (
    <ResumeMain
      sections={sections.filter(isShown)}
      sectionContent={sectionContent}
    />
  );
}
