import type { ReactNode } from "react";

import { EducationItem } from "@/components/education/education-item";

import type { EducationEntry } from "@/types/domain/education-entry";

type EducationListProps = {
  entries: readonly EducationEntry[];
};

type DenseListProps = {
  children: ReactNode;
};

export function EducationList({ entries }: EducationListProps) {
  const toEducationItem = (entry: EducationEntry) => (
    <EducationItem
      key={`${entry.institution}|${entry.credential}`}
      entry={entry}
    />
  );

  return <DenseList>{entries.map(toEducationItem)}</DenseList>;
}

function DenseList({ children }: DenseListProps) {
  return <ul className="space-y-3">{children}</ul>;
}
