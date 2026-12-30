"use client";

import { type ReactNode, useState } from "react";

type DisclosureProps = {
  subject: string;
  children: ReactNode;
};

type DisclosureToggleProps = {
  expanded: boolean;
  subject: string;
  onToggle: () => void;
};

type DisclosurePanelProps = {
  expanded: boolean;
  children: ReactNode;
};

type DisclosureShellProps = {
  children: ReactNode;
};

const COLLAPSED_LABEL = "More";
const EXPANDED_LABEL = "Less";
const PANEL_MOTION_CLASS =
  "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none";

export function Disclosure({ subject, children }: DisclosureProps) {
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => {
    setExpanded((wasExpanded) => !wasExpanded);
  };

  return (
    <DisclosureShell>
      <DisclosureToggle
        expanded={expanded}
        subject={subject}
        onToggle={toggleExpanded}
      />
      <DisclosurePanel expanded={expanded}>{children}</DisclosurePanel>
    </DisclosureShell>
  );
}

function DisclosureShell({ children }: DisclosureShellProps) {
  return <div className="flex flex-col">{children}</div>;
}

function DisclosureToggle({
  expanded,
  subject,
  onToggle,
}: DisclosureToggleProps) {
  const label = expanded ? EXPANDED_LABEL : COLLAPSED_LABEL;

  return (
    <button
      type="button"
      className="text-muted text-small screen-only order-2 mt-2 underline"
      aria-expanded={expanded}
      aria-label={`${label}, ${subject}`}
      onClick={onToggle}
    >
      {label}
    </button>
  );
}

function DisclosurePanel({ expanded, children }: DisclosurePanelProps) {
  const rowClass = expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]";

  return (
    <div
      className={`disclosure-panel order-1 ${PANEL_MOTION_CLASS} ${rowClass}`}
      aria-hidden={!expanded}
      inert={!expanded}
    >
      <div className="disclosure-panel-body overflow-hidden">{children}</div>
    </div>
  );
}
