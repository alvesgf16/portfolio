import { render } from "@testing-library/react";
import type { ReactNode } from "react";

import { ResumeMain } from "@/components/layout/resume-main";

import type { ResumeSection } from "@/types/ui/resume-section";

export const summarySectionFixture: ResumeSection<"summary"> = {
  id: "summary",
  title: "Summary",
  navLabel: "Summary",
};

export const skillsSectionFixture: ResumeSection<"skills"> = {
  id: "skills",
  title: "Skills",
  navLabel: "Skills",
};

export const summaryBodyFixture = "Summary body";

export const emptySectionPlaceholder = "Section foundation placeholder.";

export function renderResumeMain<SectionId extends string>(
  sections: readonly ResumeSection<SectionId>[],
  sectionContent: Readonly<Record<SectionId, ReactNode>>,
) {
  return render(
    <ResumeMain sections={sections} sectionContent={sectionContent} />,
  );
}
