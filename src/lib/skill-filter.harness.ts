import type { SkillGroup } from "@/types/domain/skill-group";

export const reactEntry = { technologies: ["React", "TypeScript"] };

export const supabaseEntry = { technologies: ["Supabase"] };

export const languagesGroup: SkillGroup = {
  id: "languages",
  label: "Languages",
  skills: ["TypeScript", "Python"],
  evidenceIds: [],
};

export const frontEndGroup: SkillGroup = {
  id: "front-end",
  label: "Front-end",
  skills: ["React", "Redux", "Supabase"],
  evidenceIds: [],
};

export const practicesGroup: SkillGroup = {
  id: "practices",
  label: "Practices",
  skills: ["Code reviews"],
  evidenceIds: [],
};

export function labelsAndSkillsOf(groups: readonly SkillGroup[]) {
  const toLabelAndSkills = (group: SkillGroup) => ({
    label: group.label,
    skills: group.skills,
  });

  return groups.map(toLabelAndSkills);
}
