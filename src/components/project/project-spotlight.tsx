import type { ReactNode } from "react";

import { BulletList } from "@/components/shared/bullets/bullet-list";
import { ExpandedBullets } from "@/components/shared/bullets/expanded-bullets";
import { DateRange } from "@/components/shared/date-range";
import { ExternalLink } from "@/components/shared/links/external-link";
import { TechnologyLine } from "@/components/shared/technology-line";

import { projectDisclosureSubject } from "@/lib/disclosure-subject";

import type { ProjectEntry } from "@/types/domain/project-entry";

type ProjectSpotlightProps = {
  project: ProjectEntry;
};

type SpotlightPanelProps = {
  children: ReactNode;
};

type ProjectHeadingRowProps = {
  project: ProjectEntry;
};

type HeadingRowFrameProps = {
  children: ReactNode;
};

type ProjectHeadingProps = {
  name: string;
};

type ProjectSummaryProps = {
  summary: string;
};

type ProjectLinkProps = {
  url: string;
};

export function ProjectSpotlight({ project }: ProjectSpotlightProps) {
  return (
    <SpotlightPanel>
      <ProjectHeadingRow project={project} />
      <ProjectSummary summary={project.summary} />
      <ProjectLink url={project.url} />
      <TechnologyLine technologies={project.technologies} />
      <BulletList bullets={project.visibleBullets} />
      <ExpandedBullets
        bullets={project.expandedBullets}
        subject={projectDisclosureSubject(project)}
      />
    </SpotlightPanel>
  );
}

function SpotlightPanel({ children }: SpotlightPanelProps) {
  return (
    <div className="bg-spotlight border-border rounded-none border p-4">
      {children}
    </div>
  );
}

function ProjectHeadingRow({ project }: ProjectHeadingRowProps) {
  return (
    <HeadingRowFrame>
      <ProjectHeading name={project.name} />
      <DateRange
        start={project.start}
        end={project.end}
        className="text-muted text-small md:whitespace-nowrap"
      />
    </HeadingRowFrame>
  );
}

function HeadingRowFrame({ children }: HeadingRowFrameProps) {
  return (
    <div className="md:flex md:items-baseline md:justify-between md:gap-4">
      {children}
    </div>
  );
}

function ProjectHeading({ name }: ProjectHeadingProps) {
  return <h3 className="text-lead font-semibold">{name}</h3>;
}

function ProjectSummary({ summary }: ProjectSummaryProps) {
  return <p className="text-body mt-2">{summary}</p>;
}

function ProjectLink({ url }: ProjectLinkProps) {
  return (
    <ExternalLink
      href={url}
      className="text-small mt-1 block break-all underline"
    >
      {url}
    </ExternalLink>
  );
}
