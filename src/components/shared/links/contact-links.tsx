import { ExternalLink } from "@/components/shared/links/external-link";

import type { ContactDetails } from "@/types/domain/contact-details";

type ContactLinksProps = {
  contact: ContactDetails;
};

type EmailLinkProps = {
  email: string;
};

const profileLinkLabels = {
  linkedin: "LinkedIn",
  github: "GitHub",
} as const;

export function ContactLinks({ contact }: ContactLinksProps) {
  return (
    <>
      <EmailLink email={contact.email} />
      <ExternalLink href={contact.linkedin}>
        {profileLinkLabels.linkedin}
      </ExternalLink>
      <ExternalLink href={contact.github}>
        {profileLinkLabels.github}
      </ExternalLink>
    </>
  );
}

function EmailLink({ email }: EmailLinkProps) {
  return <a href={`mailto:${email}`}>{email}</a>;
}
