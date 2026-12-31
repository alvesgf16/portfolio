export type SkillFilter = {
  selectedSkills: ReadonlySet<string>;
  hiddenSectionIds: ReadonlySet<string>;
  announcement: string;
  toggleSkill: (skill: string) => void;
  clearSkills: () => void;
};
