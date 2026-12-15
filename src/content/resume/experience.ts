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
    expandedBullets: [
      {
        id: "neo-crowdin-cms",
        text: "Led the integration of Crowdin with the marketing site CMS, improving the localization workflow and streamlining multilingual content management",
      },
      {
        id: "neo-onboarding-migration",
        text: "Contributed to the migration of Neo’s user onboarding experience to React Native, helping consolidate the experience across three mobile platforms",
      },
      {
        id: "neo-advance",
        text: "Contributed to the development of Neo Advance, Neo’s upcoming overdraft/cash-advance product, working with cross-functional teams to support the implementation of a new financial product",
      },
      {
        id: "neo-ai-review-workflow",
        text: "Leveraged Claude and Cursor across the software development lifecycle and developed an AI-assisted review workflow that analyzed affected-file dependencies and automatically surfaced lint, type, test, and architectural issues before human review",
      },
      {
        id: "neo-internal-docs",
        text: "Improved internal documentation for the marketing website and React Native development, making technical knowledge more accessible and helping streamline onboarding for new engineers",
      },
    ],
  },
];
