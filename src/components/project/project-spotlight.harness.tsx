import { render, within } from "@testing-library/react";

import { ProjectSpotlight } from "@/components/project/project-spotlight";
import {
  bulletTextsFrom,
  renderedBulletTexts,
} from "@/components/shared/bullets/bullet-texts.harness";

import type { ProjectEntry } from "@/types/domain/project-entry";

export { renderedBulletTexts };

export const FIXTURE_TECHNOLOGY_LINE = "React · TypeScript";

export const projectFixture: ProjectEntry = {
  id: "globex-portal",
  name: "Globex Partner Portal",
  url: "https://globex.example.com/",
  start: "2024-01",
  end: "2024-12",
  summary: "Built the partner portal used to review account requests.",
  technologies: ["React", "TypeScript"],
  visibleBullets: [
    {
      id: "request-review",
      text: "Shipped the request review workflow used by every partner",
    },
  ],
  expandedBullets: [],
};

export const expandableProjectFixture: ProjectEntry = {
  ...projectFixture,
  id: "expandable-portal",
  expandedBullets: [
    {
      id: "sprint-delivery",
      text: "Planned sprints with the team and delivered every release on time",
    },
  ],
};

export function renderProjectSpotlight(project: ProjectEntry = projectFixture) {
  const { container } = render(<ProjectSpotlight project={project} />);

  return container;
}

export function expectedBulletTexts(
  project: ProjectEntry = projectFixture,
): string[] {
  return bulletTextsFrom(project.visibleBullets);
}

export function expectedExpandedBulletTexts(project: ProjectEntry): string[] {
  return bulletTextsFrom(project.expandedBullets);
}

export function coreContentElements(container: HTMLElement): HTMLElement[] {
  const spotlight = within(container);

  return [
    spotlight.getByRole("heading", { name: projectFixture.name }),
    spotlight.getByText(projectFixture.summary),
    spotlight.getByRole("link", { name: projectFixture.url }),
    spotlight.getByText(FIXTURE_TECHNOLOGY_LINE),
  ];
}
