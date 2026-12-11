import type { ReactNode } from "react";

import type { EducationEntry } from "@/types/domain/education-entry";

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

export function EducationItem({ entry }: EducationItemProps) {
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
