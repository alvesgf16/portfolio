import type { ExperienceEntry } from "@/types/domain/experience-entry";

export const experience: readonly ExperienceEntry[] = [
  {
    id: "neo",
    company: "Neo Financial",
    role: "Software Developer",
    url: "https://www.neofinancial.com/",
    location: "Calgary, AB",
    start: "2025-10",
    end: "2026-09",
    technologies: [
      "React Native",
      "React",
      "TypeScript",
      "JavaScript",
      "Crowdin",
      "CMS integrations",
      "Cursor",
      "Claude",
    ],
    visibleBullets: [
      {
        id: "neo-home-experience",
        text: "Contributed to Neo’s new app Home experience using React Native, helping drive a 30%+ increase in Neo Savings cross-sell and 33% growth in accounts opened following launch",
      },
      {
        id: "neo-profile-experience",
        text: "Developed the new Profile experience across Web, iOS, and Android using React Native, helping establish a more unified cross-platform architecture",
      },
      {
        id: "neo-marketing-integrations",
        text: "Assisted with integrating third-party platforms supporting marketing campaigns and business intelligence, contributing to targeted customer communications and product behaviour measurement that helped grow Neo’s active user base by 20%",
      },
    ],
    // Disclosure wiring only — production expanded details are added later.
    expandedBullets: [],
  },
];
