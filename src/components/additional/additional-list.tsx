import type { ReactNode } from "react";

import { VolunteerRow } from "@/components/additional/volunteer-row";

import type { AdditionalEntry } from "@/types/domain/additional-entry";

type AdditionalListProps = {
  entries: readonly AdditionalEntry[];
};

type QuietListProps = {
  children: ReactNode;
};

export function AdditionalList({ entries }: AdditionalListProps) {
  if (entries.length === 0) {
    return null;
  }

  const toVolunteerRow = (entry: AdditionalEntry) => (
    <VolunteerRow key={entry.id} entry={entry} />
  );

  return <QuietList>{entries.map(toVolunteerRow)}</QuietList>;
}

function QuietList({ children }: QuietListProps) {
  return <ul className="space-y-3">{children}</ul>;
}
