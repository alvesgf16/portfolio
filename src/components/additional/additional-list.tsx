import type { ReactNode } from "react";

import { DateRange } from "@/components/shared/date-range";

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

type VolunteerRowProps = {
  entry: VolunteerEntry;
};

type RowItemProps = {
  children: ReactNode;
};

type RowLabelProps = {
  label: string;
};

type RoleProseProps = {
  entry: VolunteerEntry;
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

function VolunteerRow({ entry }: VolunteerRowProps) {
  return (
    <RowItem>
      <RowLabel label={entry.label} />
      <RoleProse entry={entry} />
      <DateRange
        start={entry.start}
        end={entry.end}
        className="text-muted text-small"
      />
    </RowItem>
  );
}

function RowItem({ children }: RowItemProps) {
  return <li>{children}</li>;
}

function RowLabel({ label }: RowLabelProps) {
  return <h3 className="text-muted text-small">{label}</h3>;
}

function RoleProse({ entry }: RoleProseProps) {
  return (
    <p className="text-body">
      {entry.title}, {entry.organization}. {entry.summary}
    </p>
  );
}
