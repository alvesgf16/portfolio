import { formatDateRangeLabel } from "@/lib/format-month";

import type { ExperienceEntry } from "@/types/domain/experience-entry";
import type { ProjectEntry } from "@/types/domain/project-entry";

type ExperienceSubjectFields = Pick<
  ExperienceEntry,
  "role" | "company" | "start" | "end"
>;

type ProjectSubjectFields = Pick<ProjectEntry, "name" | "start" | "end">;

export function experienceDisclosureSubject(
  entry: ExperienceSubjectFields,
): string {
  return `${entry.role}, ${entry.company}, ${formatDateRangeLabel(entry.start, entry.end)}`;
}

export function projectDisclosureSubject(
  project: ProjectSubjectFields,
): string {
  return `${project.name}, ${formatDateRangeLabel(project.start, project.end)}`;
}
