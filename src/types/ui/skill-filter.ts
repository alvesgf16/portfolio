export type SkillFilter = {
  selectedSkills: ReadonlySet<string>;
  toggleSkill: (skill: string) => void;
  clearSkills: () => void;
};
