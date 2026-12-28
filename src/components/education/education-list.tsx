import type { ReactNode } from "react";

import { DateRange } from "@/components/shared/date-range";

import type { EducationEntry } from "@/types/domain/education-entry";

type EducationListProps = {
  entries: readonly EducationEntry[];
};

type DenseListProps = {
  children: ReactNode;
};

type EducationItemProps = {
  entry: EducationEntry;
};

type RowItemProps = {
  children: ReactNode;
};

type InstitutionHeadingProps = {
  institution: string;
};

type CredentialLineProps = {
  credential: string;
};

type DetailLineProps = {
  detail: string;
};

export function EducationList({ entries }: EducationListProps) {
  const toEducationItem = (entry: EducationEntry) => (
    <EducationItem key={entry.id} entry={entry} />
  );

  return <DenseList>{entries.map(toEducationItem)}</DenseList>;
}

function DenseList({ children }: DenseListProps) {
  return <ul className="space-y-3">{children}</ul>;
}

function EducationItem({ entry }: EducationItemProps) {
  return (
    <RowItem>
      <InstitutionHeading institution={entry.institution} />
      <CredentialLine credential={entry.credential} />
      <DateRange
        start={entry.start}
        end={entry.end}
        className="text-muted text-small md:col-start-2 md:row-span-3 md:row-start-1 md:whitespace-nowrap"
      />
      {entry.detail && <DetailLine detail={entry.detail} />}
    </RowItem>
  );
}

function RowItem({ children }: RowItemProps) {
  return (
    <li className="md:grid md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-6">
      {children}
    </li>
  );
}

function InstitutionHeading({ institution }: InstitutionHeadingProps) {
  return (
    <h3 className="text-lead font-semibold md:col-start-1">{institution}</h3>
  );
}

function CredentialLine({ credential }: CredentialLineProps) {
  return <p className="text-body md:col-start-1">{credential}</p>;
}

function DetailLine({ detail }: DetailLineProps) {
  return <p className="text-muted text-small md:col-start-1">{detail}</p>;
}
