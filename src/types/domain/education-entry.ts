import type { YearMonth } from "@/types/domain/year-month";

export type EducationEntry = {
  id: string;
  institution: string;
  credential: string;
  start: YearMonth;
  /** `null` marks a program that is still in progress. */
  end: YearMonth | null;
  /** Optional standout line such as a GPA. */
  detail?: string;
};
