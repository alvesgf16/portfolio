import type { ReactNode } from "react";

import { DateRange } from "@/components/shared/date-range";

import type { VolunteerEntry } from "@/types/domain/additional-entry";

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

export function VolunteerRow({ entry }: VolunteerRowProps) {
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
