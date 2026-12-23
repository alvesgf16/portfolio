export function withSkillToggled(
  selectedSkills: ReadonlySet<string>,
  skill: string,
): ReadonlySet<string> {
  const nextSkills = new Set(selectedSkills);

  if (!nextSkills.delete(skill)) {
    nextSkills.add(skill);
  }

  return nextSkills;
}
