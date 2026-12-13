import type { ReactNode } from "react";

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

type EducationRowProps = {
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
    <EducationRow>
      <InstitutionHeading institution={entry.institution} />
      <CredentialLine credential={entry.credential} />
      {entry.detail && <DetailLine detail={entry.detail} />}
    </EducationRow>
  );
}

function EducationRow({ children }: EducationRowProps) {
  return <li>{children}</li>;
}

function InstitutionHeading({ institution }: InstitutionHeadingProps) {
  return <h3 className="text-body font-semibold">{institution}</h3>;
}

function CredentialLine({ credential }: CredentialLineProps) {
  return <p className="text-body">{credential}</p>;
}

function DetailLine({ detail }: DetailLineProps) {
  return <p className="text-small text-muted">{detail}</p>;
}
