import type { AdditionalEntry } from "@/types/domain/additional-entry";

export const additional: readonly AdditionalEntry[] = [
  {
    id: "zoo-volunteer",
    label: "Volunteer",
    title: "Visitor Experience Volunteer",
    organization: "Wilder Institute / Calgary Zoo",
    start: "2024-05",
    end: null,
    summary:
      "Guest engagement and safe visitor operations supporting the zoo experience.",
  },
  {
    id: "spoken-languages",
    label: "Languages",
    languages: [
      { locale: "en", name: "English" },
      { locale: "pt", name: "Português" },
      { locale: "fr", name: "Français" },
    ],
  },
];
