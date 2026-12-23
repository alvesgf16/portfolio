import type { ReactNode } from "react";

import type { ResumeSectionId } from "@/content/page-ia/page-ia";
import {
  contactDestination,
  selectedProjectFor,
  stickyNavAnchorsFor,
  visibleResumeSections,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import { AdditionalList } from "@/components/additional/additional-list";
import { SiteFooter } from "@/components/contact/site-footer";
import { EducationList } from "@/components/education/education-list";
import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { Hero } from "@/components/hero/hero";
import { FilteredResumeMain } from "@/components/layout/filtered-resume-main";
import { FilteredStickyNav } from "@/components/layout/filtered-sticky-nav";
import { ProjectSpotlight } from "@/components/project/project-spotlight";
import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { SkillGroupsCarousel } from "@/components/skills/skill-groups-carousel";
import { SummaryLede } from "@/components/summary/summary-lede";

type PageFrameProps = {
  children: ReactNode;
};

const selectedProject = selectedProjectFor(resume);
const sections = visibleResumeSections(selectedProject);
const anchors = stickyNavAnchorsFor(sections);
const entriesBySectionId = {
  experience: resume.experience,
  ...(selectedProject && { project: [selectedProject] }),
};

// Every section id needs an entry; `undefined` marks a section still awaiting content.
const sectionContent = {
  summary: <SummaryLede summary={resume.summary} />,
  experience: <ExperienceTimeline entries={resume.experience} />,
  project: selectedProject && <ProjectSpotlight project={selectedProject} />,
  skills: <SkillGroupsCarousel groups={resume.skillGroups} />,
  education: <EducationList entries={resume.education} />,
  additional: <AdditionalList entries={resume.additional} />,
} satisfies Record<ResumeSectionId, ReactNode>;

export default function Home() {
  return (
    <SkillFilterProvider entriesBySectionId={entriesBySectionId}>
      <PageFrame>
        <FilteredStickyNav anchors={anchors} />
        <Hero intro={resume.intro} contact={resume.contact} />
        <FilteredResumeMain
          sections={sections}
          sectionContent={sectionContent}
        />
        <SiteFooter id={contactDestination.id} contact={resume.contact} />
      </PageFrame>
    </SkillFilterProvider>
  );
}

function PageFrame({ children }: PageFrameProps) {
  return (
    <div className="max-w-content px-page-x md:px-page-x-lg mx-auto">
      {children}
    </div>
  );
}
