import type { ReactNode } from "react";

import { ExperienceItem } from "@/components/experience/experience-item";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

type ExperienceTimelineProps = {
  entries: readonly ExperienceEntry[];
};

type TimelineListProps = {
  children: ReactNode;
};

export function ExperienceTimeline({ entries }: ExperienceTimelineProps) {
  const toExperienceItem = (entry: ExperienceEntry) => (
    <ExperienceItem key={entry.id} entry={entry} />
  );
  return (
    <TimelineList>
      {sortByMostRecentStart(entries).map(toExperienceItem)}
    </TimelineList>
  );
}

function sortByMostRecentStart(entries: readonly ExperienceEntry[]) {
  const byMostRecentStart = (
    earlier: ExperienceEntry,
    later: ExperienceEntry,
  ): number => later.start.localeCompare(earlier.start);

  return [...entries].sort(byMostRecentStart);
}

function TimelineList({ children }: TimelineListProps) {
  return <ol>{children}</ol>;
}
