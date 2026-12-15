"use client";

import { type ReactNode, useState } from "react";

type DisclosureProps = {
  children: ReactNode;
};

type DisclosureToggleProps = {
  expanded: boolean;
  onToggle: () => void;
};

type DisclosurePanelProps = {
  expanded: boolean;
  children: ReactNode;
};

const COLLAPSED_LABEL = "More";
const EXPANDED_LABEL = "Less";
const PANEL_MOTION_CLASS =
  "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none";

export function Disclosure({ children }: DisclosureProps) {
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => {
    setExpanded((wasExpanded) => !wasExpanded);
  };

  return (
    <>
      <DisclosurePanel expanded={expanded}>{children}</DisclosurePanel>
      <DisclosureToggle expanded={expanded} onToggle={toggleExpanded} />
    </>
  );
}

function DisclosureToggle({ expanded, onToggle }: DisclosureToggleProps) {
  return (
    <button
      type="button"
      className="text-muted text-small mt-2 underline"
      aria-expanded={expanded}
      onClick={onToggle}
    >
      {expanded ? EXPANDED_LABEL : COLLAPSED_LABEL}
    </button>
  );
}

function DisclosurePanel({ expanded, children }: DisclosurePanelProps) {
  const rowClass = expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]";

  return (
    <div
      className={`${PANEL_MOTION_CLASS} ${rowClass}`}
      aria-hidden={!expanded}
      inert={!expanded}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
