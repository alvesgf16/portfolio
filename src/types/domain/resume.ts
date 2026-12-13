import type { AdditionalEntry } from "@/types/domain/additional-entry";
import type { ContactDetails } from "@/types/domain/contact-details";
import type { EducationEntry } from "@/types/domain/education-entry";
import type { ExperienceEntry } from "@/types/domain/experience-entry";
import type { Intro } from "@/types/domain/intro";
import type { ProjectEntry } from "@/types/domain/project-entry";
import type { SkillGroup } from "@/types/domain/skill-group";

export type Resume = {
  intro: Intro;
  contact: ContactDetails;
  summary: string;
  experience: readonly ExperienceEntry[];
  projects: readonly ProjectEntry[];
  selectedProjectId: ProjectEntry["id"];
  skillGroups: readonly SkillGroup[];
  education: readonly EducationEntry[];
  additional: readonly AdditionalEntry[];
};
