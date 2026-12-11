import { formatMonth } from "@/lib/format-month";

// Malformed values and years outside 2000-2199 sit outside the YearMonth type on purpose.
export const malformedMonths = [
  "2026-00",
  "2026-1",
  "26-01",
  "1-01",
  "1999-01",
  "2200-01",
  "2026-01-15",
  "",
  "Jan",
];

export function monthsNotRejected(values: readonly string[]): string[] {
  const isAccepted = (value: string): boolean => {
    const outcome = formatMonth(value);

    return outcome.status !== "invalid" || outcome.value !== value;
  };

  return values.filter(isAccepted);
}
