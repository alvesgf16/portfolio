"use client";

import type { ReactNode } from "react";

import { useHiddenSectionIds } from "@/components/shared/skill-filter/use-hidden-section-ids";

import type { ResumeSection } from "@/types/ui/resume-section";

type ResumeMainProps<SectionId extends string> = {
  sections: readonly ResumeSection<SectionId>[];
  sectionContent: Readonly<Record<SectionId, ReactNode>>;
  headingAccessories?: Readonly<Partial<Record<SectionId, ReactNode>>>;
};

type PageMainProps = {
  children: ReactNode;
};

type SectionBlockProps = {
  id: string;
  title: string;
  headingAccessory?: ReactNode;
  children?: ReactNode;
};

export function ResumeMain<SectionId extends string>({
  sections,
  sectionContent,
  headingAccessories,
}: ResumeMainProps<SectionId>) {
  const hiddenSectionIds = useHiddenSectionIds();
  const isShown = (section: ResumeSection<SectionId>) =>
    !hiddenSectionIds.has(section.id);
  const toSectionBlock = (section: ResumeSection<SectionId>) => (
    <SectionBlock
      key={section.id}
      id={section.id}
      title={section.title}
      headingAccessory={headingAccessories?.[section.id]}
    >
      {sectionContent[section.id]}
    </SectionBlock>
  );

  return <PageMain>{sections.filter(isShown).map(toSectionBlock)}</PageMain>;
}

function PageMain({ children }: PageMainProps) {
  return <main>{children}</main>;
}

function SectionBlock({
  id,
  title,
  headingAccessory,
  children,
}: SectionBlockProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="border-border py-section border-t"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2
          id={headingId}
          className="text-muted text-small tracking-heading font-semibold uppercase"
        >
          {title}
        </h2>
        {headingAccessory}
      </div>
      {children ?? (
        <p className="text-muted text-body">Section foundation placeholder.</p>
      )}
    </section>
  );
}
