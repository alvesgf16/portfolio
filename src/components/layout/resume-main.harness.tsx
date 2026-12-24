import { render, within } from "@testing-library/react";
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

export const headingAccessoryFixture = "Heading accessory";

export function renderResumeMain<SectionId extends string>(
  sections: readonly ResumeSection<SectionId>[],
  sectionContent: Readonly<Record<SectionId, ReactNode>>,
  headingAccessories?: Readonly<Partial<Record<SectionId, ReactNode>>>,
) {
  return render(
    <ResumeMain
      sections={sections}
      sectionContent={sectionContent}
      headingAccessories={headingAccessories}
    />,
  );
}

export function headingRowOf(
  container: HTMLElement,
  title: string,
): HTMLElement | null {
  return within(container).getByRole("heading", { name: title }).parentElement;
}
