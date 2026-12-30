import { formatMonthLabel } from "@/lib/format-month";

import type { YearMonth } from "@/types/domain/year-month";

type DateRangeProps = {
  start: YearMonth;
  end: YearMonth | null;
  className?: string;
};

export function DateRange({ start, end, className }: DateRangeProps) {
  return (
    <p className={className}>
      <time dateTime={start}>{formatMonthLabel(start)}</time>
      {" – "}
      {end === null ? (
        "Present"
      ) : (
        <time dateTime={end}>{formatMonthLabel(end)}</time>
      )}
    </p>
  );
}
