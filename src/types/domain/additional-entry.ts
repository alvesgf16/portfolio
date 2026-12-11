import type { YearMonth } from "@/types/domain/year-month";

export type VolunteerEntry = {
  id: string;
  label: string;
  title: string;
  organization: string;
  start: YearMonth;
  /** `null` marks a role that is still ongoing. */
  end: YearMonth | null;
  summary: string;
};

export type AdditionalEntry = VolunteerEntry;
