import type { ReactNode } from "react";

import { SectionBlock } from "@/components/layout/section-block";

import type { ResumeSection } from "@/types/ui/resume-section";

type ResumeMainProps<SectionId extends string> = {
  sections: readonly ResumeSection<SectionId>[];
  sectionContent: Readonly<Record<SectionId, ReactNode>>;
};

type PageMainProps = {
  children: ReactNode;
};

export function ResumeMain<SectionId extends string>({
  sections,
  sectionContent,
}: ResumeMainProps<SectionId>) {
  const toSectionBlock = (section: ResumeSection<SectionId>) => (
    <SectionBlock key={section.id} id={section.id} title={section.title}>
      {sectionContent[section.id]}
    </SectionBlock>
  );

  return <PageMain>{sections.map(toSectionBlock)}</PageMain>;
}

function PageMain({ children }: PageMainProps) {
  return <main>{children}</main>;
}
