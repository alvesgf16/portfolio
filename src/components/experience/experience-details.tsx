import type { ReactNode } from "react";

import { BulletList } from "@/components/shared/bullets/bullet-list";
import { ExpandedBullets } from "@/components/shared/bullets/expanded-bullets";
import { ExternalLink } from "@/components/shared/links/external-link";
import { TechnologyLine } from "@/components/shared/technology-line";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

type ExperienceDetailsProps = {
  entry: ExperienceEntry;
};

type DetailsColumnProps = {
  children: ReactNode;
};

type RoleHeadingProps = {
  role: string;
};

type CompanyLineProps = {
  company: string;
  url: string;
  location: string;
};

type CompanyRowProps = {
  children: ReactNode;
};

type CompanyLocationProps = {
  location: string;
};

export function ExperienceDetails({ entry }: ExperienceDetailsProps) {
  return (
    <DetailsColumn>
      <RoleHeading role={entry.role} />
      <CompanyLine
        company={entry.company}
        url={entry.url}
        location={entry.location}
      />
      <TechnologyLine technologies={entry.technologies} />
      <BulletList bullets={entry.visibleBullets} />
      <ExpandedBullets bullets={entry.expandedBullets} />
    </DetailsColumn>
  );
}

function DetailsColumn({ children }: DetailsColumnProps) {
  return <div>{children}</div>;
}

function RoleHeading({ role }: RoleHeadingProps) {
  return <h3 className="text-lead font-semibold">{role}</h3>;
}

function CompanyLine({ company, url, location }: CompanyLineProps) {
  return (
    <CompanyRow>
      <ExternalLink href={url} className="underline">
        {company}
      </ExternalLink>
      {" · "}
      <CompanyLocation location={location} />
    </CompanyRow>
  );
}

function CompanyRow({ children }: CompanyRowProps) {
  return <p className="text-body">{children}</p>;
}

function CompanyLocation({ location }: CompanyLocationProps) {
  return <span className="text-muted">{location}</span>;
}
