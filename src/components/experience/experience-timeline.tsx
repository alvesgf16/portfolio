import type { ReactNode } from "react";

import { ExperienceDateRail } from "@/components/experience/experience-date-rail";
import { ExperienceDetails } from "@/components/experience/experience-details";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

type ExperienceTimelineProps = {
  entries: readonly ExperienceEntry[];
};

type TimelineListProps = {
  children: ReactNode;
};

type ExperienceItemProps = {
  entry: ExperienceEntry;
};

type TimelineRowProps = {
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

function ExperienceItem({ entry }: ExperienceItemProps) {
  return (
    <TimelineRow>
      <ExperienceDateRail start={entry.start} end={entry.end} />
      <ExperienceDetails entry={entry} />
    </TimelineRow>
  );
}

function TimelineRow({ children }: TimelineRowProps) {
  return (
    <li className="grid grid-cols-[auto_1fr] gap-x-5 pb-8 last:pb-0">
      {children}
    </li>
  );
}
