import type { ReactNode } from "react";

import { VolunteerRow } from "@/components/additional/volunteer-row";

import type {
  AdditionalEntry,
  VolunteerEntry,
} from "@/types/domain/additional-entry";

type AdditionalListProps = {
  entries: readonly AdditionalEntry[];
};

type QuietListProps = {
  children: ReactNode;
};

export function AdditionalList({ entries }: AdditionalListProps) {
  const volunteers = entries.filter(isVolunteerEntry);
  if (volunteers.length === 0) {
    return null;
  }

  const toVolunteerRow = (entry: VolunteerEntry) => (
    <VolunteerRow key={entry.id} entry={entry} />
  );

  return <QuietList>{volunteers.map(toVolunteerRow)}</QuietList>;
}

function isVolunteerEntry(entry: AdditionalEntry): entry is VolunteerEntry {
  return "organization" in entry;
}

function QuietList({ children }: QuietListProps) {
  return <ul className="space-y-3">{children}</ul>;
}
