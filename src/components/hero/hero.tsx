import type { ReactNode } from "react";

import { PrintButton } from "@/components/hero/print-button";
import { ContactLinks } from "@/components/shared/links/contact-links";
import { InlineLinks } from "@/components/shared/links/inline-links";

import type { ContactDetails } from "@/types/domain/contact-details";
import type { Intro } from "@/types/domain/intro";

type HeroProps = {
  intro: Intro;
  contact: ContactDetails;
};

type HeroFrameProps = {
  children: ReactNode;
};

type HeroIntroProps = {
  intro: Intro;
};

export function Hero({ intro, contact }: HeroProps) {
  return (
    <HeroFrame>
      <HeroIntro intro={intro} />
      <InlineLinks className="text-body mt-3">
        <ContactLinks contact={contact} />
      </InlineLinks>
      <PrintButton />
    </HeroFrame>
  );
}

function HeroFrame({ children }: HeroFrameProps) {
  return <header className="pt-10 pb-6">{children}</header>;
}

function HeroIntro({ intro }: HeroIntroProps) {
  return (
    <>
      <h1 className="text-display sm:text-display-lg md:text-display-xl font-serif leading-tight font-semibold tracking-tight break-words">
        {intro.name}
      </h1>
      <p className="text-title mt-2">{intro.title}</p>
      <p className="text-muted text-small mt-1">{intro.location}</p>
    </>
  );
}
