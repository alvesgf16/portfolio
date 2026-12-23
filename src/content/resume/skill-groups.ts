import type { SkillGroup } from "@/types/domain/skill-group";

/**
 * Skill lists may include tools beyond linked entry tech stacks; evidenceIds are group-level.
 * The skill filter matches entry technologies instead, so a filterable skill must appear there.
 */
export const skillGroups: readonly SkillGroup[] = [
  {
    id: "languages",
    label: "Languages",
    skills: ["TypeScript", "JavaScript", "SQL", "Python"],
    evidenceIds: ["neo", "scuba"],
  },
  {
    id: "front-end",
    label: "Front-end",
    skills: [
      "React Native",
      "React",
      "Next.js",
      "HTML",
      "CSS",
      "Tailwind",
      "Material UI",
      "Redux",
    ],
    evidenceIds: ["neo", "scuba"],
  },
  {
    id: "back-end-data",
    label: "Back-end & data",
    skills: ["Node.js", "Express", "Supabase", "REST APIs"],
    evidenceIds: ["scuba", "neo"],
  },
  {
    id: "platforms-tools",
    label: "Platforms & tools",
    skills: ["Git", "GitHub", "Cursor", "Claude", "Crowdin", "Docker", "Jira"],
    evidenceIds: ["neo", "scuba"],
  },
  {
    id: "practices",
    label: "Practices",
    skills: [
      "Code reviews",
      "Debugging",
      "Clean code",
      "Cross-platform delivery",
    ],
    evidenceIds: ["neo", "scuba"],
  },
];
