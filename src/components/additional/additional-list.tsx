import type { ReactNode } from "react";

import { AdditionalRow } from "@/components/additional/additional-row";

import type { AdditionalEntry } from "@/types/domain/additional-entry";

type AdditionalListProps = {
  entries: readonly AdditionalEntry[];
};

type QuietListProps = {
  children: ReactNode;
};

export function AdditionalList({ entries }: AdditionalListProps) {
  const toRow = (entry: AdditionalEntry) => (
    <AdditionalRow key={entry.id} entry={entry} />
  );

  return entries.length > 0 && <QuietList>{entries.map(toRow)}</QuietList>;
}

function QuietList({ children }: QuietListProps) {
  return <ul className="space-y-3">{children}</ul>;
}
