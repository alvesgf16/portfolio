"use client";

import { type ReactNode, useState } from "react";

import { SkillFilterContext } from "@/components/shared/skill-filter/skill-filter-context";

import { withSkillToggled } from "@/lib/with-skill-toggled";

type SkillFilterProviderProps = {
  children: ReactNode;
};

const noSkills: ReadonlySet<string> = new Set();

export function SkillFilterProvider({ children }: SkillFilterProviderProps) {
  const [selectedSkills, setSelectedSkills] = useState(noSkills);
  const toggleSkill = (skill: string) => {
    setSelectedSkills((current) => withSkillToggled(current, skill));
  };
  const clearSkills = () => {
    setSelectedSkills(noSkills);
  };

  return (
    <SkillFilterContext value={{ selectedSkills, toggleSkill, clearSkills }}>
      {children}
    </SkillFilterContext>
  );
}
