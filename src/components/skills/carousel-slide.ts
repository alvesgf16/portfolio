export type SlidePresence = "selected" | "peek" | "concealed";

const SLIDE_PEEK = "2.75rem";

export const carouselSlideClassName = "w-[calc(100%-2.75rem)] shrink-0 pr-4";

export function carouselTrackOffset(
  selectedIndex: number,
  groupCount: number,
): string {
  if (groupCount < 2) {
    return "translateX(0)";
  }

  return slideOffset(selectedIndex);
}

export function slidePresence(
  slideIndex: number,
  selectedIndex: number,
): SlidePresence {
  if (slideIndex === selectedIndex) {
    return "selected";
  }

  if (Math.abs(slideIndex - selectedIndex) === 1) {
    return "peek";
  }

  return "concealed";
}

function slideOffset(selectedIndex: number): string {
  return `translateX(calc(${-selectedIndex} * (100% - ${SLIDE_PEEK})))`;
}
