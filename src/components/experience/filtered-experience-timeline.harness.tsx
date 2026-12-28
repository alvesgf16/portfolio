import {
  fireEvent,
  isInaccessible,
  render,
  within,
} from "@testing-library/react";
import { expect } from "vitest";

import {
  experienceFixture,
  initechFixture,
} from "@/components/experience/experience-timeline.harness";
import { FilteredExperienceTimeline } from "@/components/experience/filtered-experience-timeline";
import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

const entries = [
  experienceFixture,
  { ...initechFixture, technologies: ["Go"] },
];

export function renderFilteredExperience() {
  const { container } = render(
    <SkillFilterProvider>
      <FilterControls />
      <FilteredExperienceTimeline entries={entries} />
    </SkillFilterProvider>,
  );

  return container;
}

export function clickFilterControl(container: HTMLElement, name: string) {
  fireEvent.click(within(container).getByRole("button", { name }));
}

export function renderedCompanies(container: HTMLElement): string[] {
  const timeline = timelineIn(container);

  assertVisible(timeline);

  const companies = [...timeline.childNodes]
    .filter(isMeaningfulNode)
    .map(companyInRow);

  expect(companies.length).toBeGreaterThan(0);

  return companies;
}

function timelineIn(container: HTMLElement): HTMLElement {
  const children = [...container.childNodes].filter(isMeaningfulNode);
  const timelines = children.filter(isTimeline);
  const unexpected = children.filter(isUnexpectedContent);

  expect(timelines).toHaveLength(1);
  expect(unexpected).toEqual([]);

  const timeline = timelines[0];

  if (!(timeline instanceof HTMLOListElement)) {
    throw new Error("Missing experience timeline");
  }

  return timeline;
}

function isTimeline(node: Node): boolean {
  return node instanceof HTMLOListElement;
}

function isUnexpectedContent(node: Node): boolean {
  return !isTimeline(node) && !(node instanceof HTMLButtonElement);
}

function isMeaningfulNode(node: Node): boolean {
  if (node.nodeType === Node.COMMENT_NODE) {
    return false;
  }

  return (
    node.nodeType !== Node.TEXT_NODE || (node.nodeValue ?? "").trim() !== ""
  );
}

function companyInRow(row: Node): string {
  if (!(row instanceof HTMLLIElement)) {
    throw new Error(`Unexpected experience timeline content: ${row.nodeName}`);
  }

  assertVisible(row);

  const links = [...row.querySelectorAll('a, [role="link"]')];

  expect(links).toHaveLength(1);

  const link = within(row).getByRole("link");

  expect(link).toBe(links[0]);
  assertVisible(link);

  const company = visibleText(link).replace(/\s+/g, " ").trim();

  expect(company).not.toBe("");
  expect(link).toHaveAccessibleName(company);
  ensureCompanyOwnsRow(row, company);

  return company;
}

function ensureCompanyOwnsRow(row: HTMLLIElement, company: string): void {
  const entry = entries.find((candidate) => candidate.company === company);

  if (entry === undefined) {
    throw new Error(`Unexpected company: ${company}`);
  }

  const start = row.querySelector("time");

  if (start === null) {
    throw new Error(`Missing start date for ${company}`);
  }

  assertVisible(start);
  expect(start).toHaveAttribute("datetime", entry.start);
  expect(visibleText(start).trim()).not.toBe("");
}

function assertVisible(element: Element): void {
  expect(element).toBeInTheDocument();
  expect(element).toBeVisible();

  if (isInaccessible(element) || hasConcealingAncestor(element)) {
    throw new Error(`Hidden experience content: ${element.outerHTML}`);
  }
}

function hasConcealingAncestor(element: Element | null): boolean {
  return (
    element !== null &&
    (isConcealed(element) || hasConcealingAncestor(element.parentElement))
  );
}

function isConcealed(element: Element): boolean {
  const style = getComputedStyle(element);
  const hiddenClasses = [
    "hidden",
    "invisible",
    "sr-only",
    "opacity-0",
    "text-transparent",
  ];
  const hidesClass = (name: string) => element.classList.contains(name);

  return (
    element.hasAttribute("hidden") ||
    element.hasAttribute("inert") ||
    element.getAttribute("aria-hidden") === "true" ||
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.visibility === "collapse" ||
    Number(style.opacity) === 0 ||
    style.color === "transparent" ||
    style.color === "rgba(0, 0, 0, 0)" ||
    element.matches("script, style, template, noscript") ||
    hiddenClasses.some(hidesClass) ||
    isClosedDetailsContent(element)
  );
}

function isClosedDetailsContent(element: Element): boolean {
  const parent = element.parentElement;

  return (
    parent instanceof HTMLDetailsElement &&
    !parent.open &&
    element.tagName !== "SUMMARY"
  );
}

function visibleText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.nodeValue ?? "";
  }

  if (!(node instanceof Element) || isConcealed(node)) {
    return "";
  }

  return [...node.childNodes].map(visibleText).join("");
}

function FilterControls() {
  const { toggleSkill, clearSkills } = useSkillFilter();
  const toToggle = (skill: string) => (
    <button key={skill} type="button" onClick={() => toggleSkill(skill)}>
      {skill}
    </button>
  );

  return (
    <>
      {["React", "Go"].map(toToggle)}
      <button type="button" onClick={clearSkills}>
        Clear filters
      </button>
    </>
  );
}
