import type { ReactNode } from "react";

import { DateRange } from "@/components/shared/date-range";

import type {
  AdditionalEntry,
  LanguagesEntry,
  SpokenLanguage,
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

type ChipListProps = {
  languages: readonly SpokenLanguage[];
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
    <RowItem>
      <RowLabel label={label} />
      <RoleProse entry={entry} />
      <DateRange start={start} end={end} className="text-muted text-small" />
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

function ChipList({ languages }: ChipListProps) {
  const toChip = (language: SpokenLanguage) => (
    <li
      key={language.id}
      className="text-nav text-muted border-border list-none border px-1.5 py-0.5"
    >
      {language.name}
    </li>
  );

  return (
    <ul className="flex list-none flex-wrap gap-1.5 p-0">
      {languages.map(toChip)}
    </ul>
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
