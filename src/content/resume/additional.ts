import type { AdditionalEntry } from "@/types/domain/additional-entry";

export const additional: readonly AdditionalEntry[] = [
  {
    kind: "volunteer",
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
    kind: "languages",
    id: "spoken-languages",
    label: "Languages",
    languages: [
      { id: "en", locale: "en-CA", name: "English" },
      { id: "pt", locale: "pt-BR", name: "Português" },
      { id: "fr", locale: "fr-CA", name: "Français" },
    ],
  },
];
