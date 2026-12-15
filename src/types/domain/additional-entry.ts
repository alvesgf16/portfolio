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

export type SpokenLanguage = {
  /**
   * BCP 47 language tag, e.g. `pt`. Unique within a `LanguagesEntry` so chips
   * can use it as their React key.
   */
  locale: string;
  /** The language's name in that language, e.g. `Português`. */
  name: string;
};

export type LanguagesEntry = {
  id: string;
  label: string;
  languages: readonly SpokenLanguage[];
};

export type AdditionalEntry = VolunteerEntry | LanguagesEntry;
