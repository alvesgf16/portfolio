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
    <li>
      <h3 className="text-body font-semibold">{entry.institution}</h3>
      <p className="text-body">{entry.credential}</p>
      {entry.detail && <p className="text-small text-muted">{entry.detail}</p>}
    </li>
  );
}
