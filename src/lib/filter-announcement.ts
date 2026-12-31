import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type { TechnologyStack } from "@/types/domain/technology-stack";

type EntriesBySectionId = Readonly<Record<string, readonly TechnologyStack[]>>;

export function filterAnnouncement(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): string {
  if (selectedSkills.size === 0) {
    return "Filters cleared.";
  }

  return `${selectionPhrase(selectedSkills)}. ${matchSummary(entriesBySectionId, selectedSkills)}`;
}

function selectionPhrase(selectedSkills: ReadonlySet<string>): string {
  return `Selected ${[...selectedSkills].join(", ")}`;
}

function matchSummary(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): string {
  const experienceCount = matchingEntryCount(
    entriesBySectionId.experience,
    selectedSkills,
  );
  const projectCount = matchingEntryCount(
    entriesBySectionId.project,
    selectedSkills,
  );

  return `${countPhrase(experienceCount, "experience entry", "experience entries")} and ${countPhrase(projectCount, "project", "projects")} match.`;
}

function matchingEntryCount(
  entries: readonly TechnologyStack[] | undefined,
  selectedSkills: ReadonlySet<string>,
): number {
  const list = entries ?? [];
  const matches = (entry: TechnologyStack) =>
    usesAnySelectedSkill(entry, selectedSkills);

  return list.filter(matches).length;
}

function countPhrase(count: number, singular: string, plural: string): string {
  return count === 1 ? `1 ${singular}` : `${count} ${plural}`;
}
