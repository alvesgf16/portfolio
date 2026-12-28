import type { ReactNode } from "react";

import { ChipList } from "@/components/additional/chip-list";
import { DateRange } from "@/components/shared/date-range";

import type {
  AdditionalEntry,
  LanguagesEntry,
  VolunteerEntry,
} from "@/types/domain/additional-entry";

type AdditionalRowProps = {
  entry: AdditionalEntry;
};

type VolunteerRowProps = {
  entry: VolunteerEntry;
};

type LanguagesRowProps = {
  entry: LanguagesEntry;
};

type RowItemProps = {
  children: ReactNode;
  className?: string;
};

type RowLabelProps = {
  label: string;
};

type RoleProseProps = {
  entry: VolunteerEntry;
};

type EntryKind = AdditionalEntry["kind"];

type RowRenderers = {
  [Kind in EntryKind]: (
    entry: Extract<AdditionalEntry, { kind: Kind }>,
  ) => ReactNode;
};

const rowRenderers: RowRenderers = {
  volunteer: renderVolunteerRow,
  languages: renderLanguagesRow,
};

export function AdditionalRow({ entry }: AdditionalRowProps) {
  return renderRow(entry);
}

function renderRow<Kind extends EntryKind>(
  entry: Extract<AdditionalEntry, { kind: Kind }> & { kind: Kind },
): ReactNode {
  return rowRenderers[entry.kind](entry);
}

function renderVolunteerRow(entry: VolunteerEntry): ReactNode {
  return <VolunteerRow entry={entry} />;
}

function renderLanguagesRow(entry: LanguagesEntry): ReactNode {
  return <LanguagesRow entry={entry} />;
}

function VolunteerRow({ entry }: VolunteerRowProps) {
  const { label, start, end } = entry;

  return (
    <RowItem className="md:grid md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-6">
      <RowLabel label={label} />
      <RoleProse entry={entry} />
      <DateRange
        start={start}
        end={end}
        className="text-muted text-small md:col-start-2 md:row-span-2 md:row-start-1 md:whitespace-nowrap"
      />
    </RowItem>
  );
}

function LanguagesRow({ entry }: LanguagesRowProps) {
  return (
    <RowItem>
      <RowLabel label={entry.label} />
      <ChipList languages={entry.languages} />
    </RowItem>
  );
}

function RowItem({ children, className }: RowItemProps) {
  return <li className={className}>{children}</li>;
}

function RowLabel({ label }: RowLabelProps) {
  return <h3 className="text-muted text-small md:col-start-1">{label}</h3>;
}

function RoleProse({ entry }: RoleProseProps) {
  return (
    <p className="text-body md:col-start-1">
      {entry.title}, {entry.organization}. {entry.summary}
    </p>
  );
}
