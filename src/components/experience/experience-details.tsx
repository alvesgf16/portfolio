import type { ReactNode } from "react";

import { BulletList } from "@/components/shared/bullets/bullet-list";
import { ExpandedBullets } from "@/components/shared/bullets/expanded-bullets";
import { ExternalLink } from "@/components/shared/links/external-link";
import { TechnologyLine } from "@/components/shared/technology-line";

import { experienceDisclosureSubject } from "@/lib/disclosure-subject";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

type ExperienceIntroProps = {
  entry: ExperienceEntry;
};

type ExperienceBodyProps = {
  entry: ExperienceEntry;
};

type IntroFrameProps = {
  children: ReactNode;
};

type BodyFrameProps = {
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

export function ExperienceIntro({ entry }: ExperienceIntroProps) {
  return (
    <IntroFrame>
      <RoleHeading role={entry.role} />
      <CompanyLine
        company={entry.company}
        url={entry.url}
        location={entry.location}
      />
    </IntroFrame>
  );
}

export function ExperienceBody({ entry }: ExperienceBodyProps) {
  return (
    <BodyFrame>
      <TechnologyLine technologies={entry.technologies} />
      <BulletList bullets={entry.visibleBullets} />
      <ExpandedBullets
        bullets={entry.expandedBullets}
        subject={experienceDisclosureSubject(entry)}
      />
    </BodyFrame>
  );
}

function IntroFrame({ children }: IntroFrameProps) {
  return (
    <div className="order-1 min-w-0 md:order-none md:col-start-2">
      {children}
    </div>
  );
}

function BodyFrame({ children }: BodyFrameProps) {
  return (
    <div className="order-3 min-w-0 md:order-none md:col-start-2">
      {children}
    </div>
  );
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
      <CompanySeparator />
      <CompanyLocation location={location} />
    </CompanyRow>
  );
}

function CompanyRow({ children }: CompanyRowProps) {
  return <p className="text-lead">{children}</p>;
}

function CompanyLocation({ location }: CompanyLocationProps) {
  return <span className="text-muted block md:inline">{location}</span>;
}

function CompanySeparator() {
  return <span className="hidden md:inline"> · </span>;
}
