import type { ReactNode } from "react";

import { ExperienceDateRail } from "@/components/experience/experience-date-rail";
import {
  ExperienceBody,
  ExperienceIntro,
} from "@/components/experience/experience-details";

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
      <ExperienceIntro entry={entry} />
      <ExperienceDateRail start={entry.start} end={entry.end} />
      <ExperienceBody entry={entry} />
    </TimelineRow>
  );
}

function TimelineRow({ children }: TimelineRowProps) {
  return (
    <li className="flex flex-col gap-y-1 pb-8 last:pb-0 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-5">
      {children}
    </li>
  );
}
