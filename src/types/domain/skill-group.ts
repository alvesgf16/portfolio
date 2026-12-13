export type SkillGroup = {
  id: string;
  label: string;
  skills: readonly string[];
  /**
   * Related experience or project ids for this group as a whole.
   * Not a per-skill whitelist against those entries' technologies or bullets.
   */
  evidenceIds: readonly string[];
};
