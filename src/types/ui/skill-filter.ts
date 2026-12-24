export type SkillFilter = {
  selectedSkills: ReadonlySet<string>;
  hiddenSectionIds: ReadonlySet<string>;
  toggleSkill: (skill: string) => void;
  clearSkills: () => void;
};
