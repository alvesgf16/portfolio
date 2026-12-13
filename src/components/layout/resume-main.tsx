import type { ReactNode } from "react";

import type { ResumeSection } from "@/types/ui/resume-section";

type ResumeMainProps<SectionId extends string> = {
  sections: readonly ResumeSection<SectionId>[];
  sectionContent: Readonly<Record<SectionId, ReactNode>>;
};

type PageMainProps = {
  children: ReactNode;
};

type SectionBlockProps = {
  id: string;
  title: string;
  children?: ReactNode;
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

function SectionBlock({ id, title, children }: SectionBlockProps) {
  return (
    <section id={id} className="border-border py-section border-t">
      <h2 className="text-muted text-small tracking-heading mb-3 font-semibold uppercase">
        {title}
      </h2>
      {children ?? (
        <p className="text-muted text-body">Section foundation placeholder.</p>
      )}
    </section>
  );
}
