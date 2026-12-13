export type SkillGroup = {
  id: string;
  label: string;
  items: readonly string[];
  /** Experience or project ids this group is evidenced by. */
  evidenceIds: readonly string[];
};
