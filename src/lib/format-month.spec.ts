import { describe, expect, it } from "vitest";

import { formatDateRangeLabel, formatMonth } from "@/lib/format-month";
import { malformedMonths, monthsNotRejected } from "@/lib/format-month.harness";

import type { YearMonth } from "@/types/domain/year-month";

describe("formatMonth", () => {
  it("formats a year-month as abbreviated month and year", () => {
    expect(formatMonth("2025-10")).toEqual({
      status: "formatted",
      text: "Oct 2025",
    });
  });

  it("returns an invalid outcome for a month typed as YearMonth but out of range", () => {
    // @ts-expect-error month 13 is outside the YearMonth type
    const outOfRange: YearMonth = "2026-13";

    expect(formatMonth(outOfRange)).toEqual({
      status: "invalid",
      value: "2026-13",
    });
  });

  it("returns an invalid outcome echoing every malformed value", () => {
    expect(monthsNotRejected(malformedMonths)).toEqual([]);
  });
});

describe("formatDateRangeLabel", () => {
  it("labels a closed date range with abbreviated months", () => {
    expect(formatDateRangeLabel("2025-10", "2026-09")).toBe(
      "Oct 2025 – Sep 2026",
    );
  });

  it("labels an open date range through Present", () => {
    expect(formatDateRangeLabel("2025-06", null)).toBe("Jun 2025 – Present");
  });
});
