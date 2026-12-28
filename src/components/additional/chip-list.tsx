import type { SpokenLanguage } from "@/types/domain/additional-entry";

type ChipListProps = {
  languages: readonly SpokenLanguage[];
};

export function ChipList({ languages }: ChipListProps) {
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
