import type { ReactNode } from "react";

import { DateRange } from "@/components/shared/date-range";

import type { YearMonth } from "@/types/domain/year-month";

type ExperienceDateRailProps = {
  start: YearMonth;
  end: YearMonth | null;
};

type RailFrameProps = {
  children: ReactNode;
};

export function ExperienceDateRail({ start, end }: ExperienceDateRailProps) {
  return (
    <RailFrame>
      <DateRange start={start} end={end} className="md:whitespace-nowrap" />
    </RailFrame>
  );
}

function RailFrame({ children }: RailFrameProps) {
  return (
    <div className="text-muted text-small md:border-border md:before:bg-foreground order-2 md:relative md:order-none md:col-start-1 md:row-span-2 md:row-start-1 md:border-l md:pl-4 md:before:absolute md:before:top-1.5 md:before:-left-1.25 md:before:size-2.5 md:before:rounded-full md:before:content-['']">
      {children}
    </div>
  );
}
