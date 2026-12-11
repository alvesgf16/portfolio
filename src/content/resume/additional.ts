import type { AdditionalEntry } from "@/types/domain/additional-entry";

/** Volunteer-only until PORT-34 language chips have a renderer. */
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
];
