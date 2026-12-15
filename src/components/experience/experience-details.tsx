import type { ReactNode } from "react";

import { BulletList } from "@/components/shared/bullet-list";
import { Disclosure } from "@/components/shared/disclosure";
import { ExternalLink } from "@/components/shared/external-link";
import { TechnologyLine } from "@/components/shared/technology-line";

import type { ExperienceBullet } from "@/types/domain/experience-bullet";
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

type ExpandedBulletsProps = {
  bullets: readonly ExperienceBullet[];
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

function ExpandedBullets({ bullets }: ExpandedBulletsProps) {
  return (
    bullets.length > 0 && (
      <Disclosure>
        <BulletList bullets={bullets} />
      </Disclosure>
    )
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
