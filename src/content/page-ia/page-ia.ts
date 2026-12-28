import type { ProjectEntry } from "@/types/domain/project-entry";
import type { Resume } from "@/types/domain/resume";
import type { ResumeSection } from "@/types/ui/resume-section";
import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

export type ResumeSectionId = (typeof resumeSections)[number]["id"];
export type ProjectSelection = Pick<Resume, "projects" | "selectedProjectId">;

export const resumeSections = [
  { id: "summary", title: "Summary", navLabel: "Summary" },
  { id: "skills", title: "Skills", navLabel: "Skills" },
  { id: "experience", title: "Experience", navLabel: "Experience" },
  { id: "project", title: "Selected project", navLabel: "Project" },
  { id: "education", title: "Education", navLabel: "Education" },
  { id: "additional", title: "Additional", navLabel: "Additional" },
] as const satisfies readonly ResumeSection[];

export const contactDestination = {
  id: "contact",
  navLabel: "Contact",
} as const;

export function selectedProjectFor({
  projects,
  selectedProjectId,
}: ProjectSelection): ProjectEntry | undefined {
  const isSelected = (project: ProjectEntry) =>
    project.id === selectedProjectId;

  return projects.find(isSelected);
}

export function visibleResumeSections(
  selectedProject: ProjectEntry | undefined,
): readonly ResumeSection<ResumeSectionId>[] {
  if (selectedProject === undefined) {
    const isNotProject = (section: ResumeSection) => section.id !== "project";

    return resumeSections.filter(isNotProject);
  }

  return resumeSections;
}

export function stickyNavAnchorsFor(
  sections: readonly ResumeSection<ResumeSectionId>[],
): readonly StickyNavAnchor[] {
  const toAnchor = (section: ResumeSection) => ({
    href: `#${section.id}`,
    label: section.navLabel,
  });

  return [
    ...sections.map(toAnchor),
    {
      href: `#${contactDestination.id}`,
      label: contactDestination.navLabel,
    },
  ];
}
