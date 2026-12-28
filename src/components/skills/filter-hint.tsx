"use client";

import { type ReactNode, useId } from "react";

import { useHintVisibility } from "@/components/skills/use-hint-visibility";

type HintAnchorProps = {
  hoverHandlers: ReturnType<typeof useHintVisibility>["hoverHandlers"];
  children: ReactNode;
};

type HintTriggerProps = {
  tooltipId: string;
  triggerHandlers: ReturnType<typeof useHintVisibility>["triggerHandlers"];
};

type HintTooltipProps = {
  id: string;
  open: boolean;
};

const FILTER_HINT = "Select skills to filter experience and projects.";

export function FilterHint() {
  const tooltipId = useId();
  const { open, hoverHandlers, triggerHandlers } = useHintVisibility();

  return (
    <HintAnchor hoverHandlers={hoverHandlers}>
      <HintTrigger tooltipId={tooltipId} triggerHandlers={triggerHandlers} />
      <HintHoverBridge />
      <HintTooltip id={tooltipId} open={open} />
    </HintAnchor>
  );
}

function HintAnchor({ hoverHandlers, children }: HintAnchorProps) {
  return (
    <span className="relative inline-flex" {...hoverHandlers}>
      {children}
    </span>
  );
}

function HintHoverBridge() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-full left-0 h-2 w-64 max-w-[min(16rem,calc(100vw-5rem))]"
    />
  );
}

function HintTrigger({ tooltipId, triggerHandlers }: HintTriggerProps) {
  return (
    <button
      type="button"
      aria-label="About skill filters"
      aria-describedby={tooltipId}
      className="text-muted hover:text-foreground cursor-pointer"
      {...triggerHandlers}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="size-4"
      >
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 7.5v3.5M8 5h.01" />
      </svg>
    </button>
  );
}

function HintTooltip({ id, open }: HintTooltipProps) {
  return (
    <span
      role="tooltip"
      id={id}
      hidden={!open}
      className="absolute top-full left-0 z-10 pt-2"
    >
      <span className="bg-foreground text-background text-small block w-max max-w-[min(16rem,calc(100vw-5rem))] px-2 py-1">
        {FILTER_HINT}
      </span>
    </span>
  );
}
