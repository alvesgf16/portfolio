import type { YearMonth } from "@/types/domain/year-month";

export type VolunteerEntry = {
  kind: "volunteer";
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
  /** Stable chip key, unique within a `LanguagesEntry`. */
  id: string;
  /** BCP 47 locale tag, e.g. `pt-BR`. */
  locale: string;
  /** The language's name in that language, e.g. `Português`. */
  name: string;
};

export type LanguagesEntry = {
  kind: "languages";
  id: string;
  label: string;
  languages: readonly SpokenLanguage[];
};

export type AdditionalEntry = VolunteerEntry | LanguagesEntry;
