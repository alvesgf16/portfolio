import type { ReactNode } from "react";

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

type SectionShellProps = {
  id: string;
  children: ReactNode;
};

type SectionHeadingProps = {
  title: string;
  accessory?: ReactNode;
};

export function ResumeMain<SectionId extends string>({
  sections,
  sectionContent,
  headingAccessories,
}: ResumeMainProps<SectionId>) {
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

  return <PageMain>{sections.map(toSectionBlock)}</PageMain>;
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
  return (
    <SectionShell id={id}>
      <SectionHeading title={title} accessory={headingAccessory} />
      {children ?? <EmptySectionPlaceholder />}
    </SectionShell>
  );
}

function SectionShell({ id, children }: SectionShellProps) {
  return (
    <section id={id} className="border-border py-section border-t">
      {children}
    </section>
  );
}

function SectionHeading({ title, accessory }: SectionHeadingProps) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-muted text-small tracking-heading font-semibold uppercase">
        {title}
      </h2>
      {accessory && <div className="flex-1">{accessory}</div>}
    </div>
  );
}

function EmptySectionPlaceholder() {
  return (
    <p className="text-muted text-body">Section foundation placeholder.</p>
  );
}
