export type SkillGroupId =
  "languages" | "front-end" | "back-end-data" | "platforms-tools" | "practices";

export type SkillGroup = {
  id: SkillGroupId;
  label: string;
  skills: readonly string[];
  /**
   * Related experience or project ids for this group as a whole.
   * Not a per-skill whitelist against those entries' technologies or bullets.
   */
  evidenceIds: readonly string[];
};

export const skillGroupIds: readonly SkillGroupId[] = [
  "languages",
  "front-end",
  "back-end-data",
  "platforms-tools",
  "practices",
];
