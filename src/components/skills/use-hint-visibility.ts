"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useState,
} from "react";

type HintOpener = "hover" | "click" | null;

type HintUpdate = HintOpener | ((by: HintOpener) => HintOpener);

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

export function useHintVisibility(): HintVisibility {
  const [openedBy, setOpenedBy] = useState<HintOpener>(null);
  const hide = () => setOpenedBy(null);

  useHideOnEscape(openedBy !== null, setOpenedBy);

  return {
    open: openedBy !== null,
    hoverHandlers: hoverHandlersFor(setOpenedBy),
    triggerHandlers: triggerHandlersFor(setOpenedBy, hide),
  };
}

function hoverHandlersFor(setOpenedBy: (update: HintUpdate) => void) {
  return {
    onPointerEnter: whenMouse(() => setOpenedBy((by) => by ?? "hover")),
    onPointerLeave: whenMouse(() =>
      setOpenedBy((by) => (by === "hover" ? null : by)),
    ),
  };
}

function triggerHandlersFor(
  setOpenedBy: (update: HintUpdate) => void,
  hide: () => void,
) {
  return {
    onClick: () => setOpenedBy((by) => (by === "click" ? null : "click")),
    onBlur: hide,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    },
  };
}

function useHideOnEscape(
  open: boolean,
  setOpenedBy: (openedBy: HintOpener) => void,
) {
  useEffect(() => {
    if (!open) return;

    const hideOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpenedBy(null);
    };

    document.addEventListener("keydown", hideOnEscape);

    return () => document.removeEventListener("keydown", hideOnEscape);
  }, [open, setOpenedBy]);
}

function whenMouse(action: () => void) {
  return (event: PointerEvent) => {
    if (event.pointerType === "mouse") action();
  };
}
