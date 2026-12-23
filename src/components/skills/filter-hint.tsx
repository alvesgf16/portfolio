"use client";

import { type KeyboardEvent, type PointerEvent, useId, useState } from "react";

type HintOpener = "hover" | "click" | null;

type HintVisibility = {
  open: boolean;
  hoverHandlers: {
    onPointerEnter: (event: PointerEvent) => void;
    onPointerLeave: (event: PointerEvent) => void;
  };
  triggerHandlers: {
    onClick: () => void;
    onBlur: () => void;
    onKeyDown: (event: KeyboardEvent) => void;
  };
};

export function FilterHint() {
  const tooltipId = useId();
  const { open, hoverHandlers, triggerHandlers } = useHintVisibility();

  return (
    <span className="relative inline-flex" {...hoverHandlers}>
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
      <span
        role="tooltip"
        id={tooltipId}
        hidden={!open}
        className="bg-foreground text-background text-small absolute top-full left-0 z-10 mt-2 w-max max-w-64 px-2 py-1"
      >
        Select skills to filter experience and projects.
      </span>
    </span>
  );
}

function useHintVisibility(): HintVisibility {
  const [openedBy, setOpenedBy] = useState<HintOpener>(null);
  const hide = () => setOpenedBy(null);

  return {
    open: openedBy !== null,
    hoverHandlers: {
      onPointerEnter: whenMouse(() => setOpenedBy((by) => by ?? "hover")),
      onPointerLeave: whenMouse(() =>
        setOpenedBy((by) => (by === "hover" ? null : by)),
      ),
    },
    triggerHandlers: {
      onClick: () => setOpenedBy((by) => (by === "click" ? null : "click")),
      onBlur: hide,
      onKeyDown: (event) => {
        if (event.key === "Escape") hide();
      },
    },
  };
}

function whenMouse(action: () => void) {
  return (event: PointerEvent) => {
    if (event.pointerType === "mouse") action();
  };
}
