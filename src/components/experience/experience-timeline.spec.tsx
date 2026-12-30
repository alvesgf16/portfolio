import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  earlierAcmeExpandableFixture,
  expandableFixture,
  expectedBulletTexts,
  expectedExpandedBulletTexts,
  experienceFixture,
  globexFixture,
  initechFixture,
  laterAcmeExpandableFixture,
  ongoingFixture,
  renderedBulletTexts,
  renderedDatetimes,
  renderExperienceTimeline,
} from "@/components/experience/experience-timeline.harness";
import {
  activateLess,
  activateMore,
  expectExpandedBulletsHidden,
  expectExpandedBulletsVisible,
  lessControl,
  moreControl,
  moreControlNames,
  toggleButton,
} from "@/components/shared/bullets/expanded-bullets.harness";

import { experienceDisclosureSubject } from "@/lib/disclosure-subject";

describe("ExperienceTimeline", () => {
  it("renders one timeline item per entry", () => {
    const container = renderExperienceTimeline([
      experienceFixture,
      globexFixture,
    ]);

    expect(container.querySelectorAll("ol > li")).toHaveLength(2);
  });

  it("renders no items for an empty payload", () => {
    const container = renderExperienceTimeline([]);

    expect(container.querySelectorAll("li")).toHaveLength(0);
  });

  it("renders the role and location", () => {
    const container = renderExperienceTimeline();

    expect(
      within(container).getByRole("heading", {
        name: experienceFixture.role,
      }),
    ).toBeInTheDocument();
    expect(
      within(container).getByText(experienceFixture.location),
    ).toBeInTheDocument();
  });

  it("links the company to its URL", () => {
    const container = renderExperienceTimeline();

    expect(
      within(container).getByRole("link", { name: experienceFixture.company }),
    ).toHaveAttribute("href", experienceFixture.url);
  });

  it("opens the company link in a new tab", () => {
    const container = renderExperienceTimeline();

    expect(
      within(container).getByRole("link", { name: experienceFixture.company }),
    ).toHaveAttribute("target", "_blank");
  });

  it("renders start and end months in the date rail", () => {
    const container = renderExperienceTimeline();

    expect(
      container.querySelector('time[datetime="2024-01"]'),
    ).toHaveTextContent("Jan 2024");
    expect(
      container.querySelector('time[datetime="2024-12"]'),
    ).toHaveTextContent("Dec 2024");
  });

  it("renders the newest role first", () => {
    const container = renderExperienceTimeline([
      experienceFixture,
      initechFixture,
    ]);

    expect(renderedDatetimes(container)).toEqual([
      "2025-06",
      "2024-01",
      "2024-12",
    ]);
  });

  it("renders Present for an ongoing role", () => {
    const container = renderExperienceTimeline([ongoingFixture]);

    expect(within(container).getByText(/Present/)).toBeInTheDocument();
    expect(container.querySelectorAll("time")).toHaveLength(1);
  });

  it("renders technologies as one tech line", () => {
    const container = renderExperienceTimeline();

    expect(
      within(container).getByText("React · TypeScript"),
    ).toBeInTheDocument();
  });

  it("renders each visible bullet", () => {
    const entries = [experienceFixture];
    const container = renderExperienceTimeline(entries);

    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts(entries),
    );
  });

  it("omits a toggle when there are no expanded bullets", () => {
    const container = renderExperienceTimeline([experienceFixture]);

    expect(toggleButton(container)).toBeNull();
  });

  it("keeps only visible bullets until More is activated", () => {
    const container = renderExperienceTimeline([expandableFixture]);

    expect(moreControl(container)).toBeInTheDocument();
    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts([expandableFixture]),
    );
    expectExpandedBulletsHidden(container, expandableFixture.expandedBullets);
  });

  it("reveals expanded bullets after More is activated", () => {
    const container = renderExperienceTimeline([expandableFixture]);

    activateMore(container);

    expect(lessControl(container)).toBeInTheDocument();
    expect(renderedBulletTexts(container)).toEqual([
      ...expectedBulletTexts([expandableFixture]),
      ...expectedExpandedBulletTexts(expandableFixture),
    ]);
    expectExpandedBulletsVisible(container, expandableFixture.expandedBullets);
  });

  it("hides expanded bullets again after Less is activated", () => {
    const container = renderExperienceTimeline([expandableFixture]);

    activateMore(container);
    activateLess(container);

    expect(moreControl(container)).toBeInTheDocument();
    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts([expandableFixture]),
    );
    expectExpandedBulletsHidden(container, expandableFixture.expandedBullets);
  });

  it("keeps the tech line visible while expanded", () => {
    const container = renderExperienceTimeline([expandableFixture]);

    activateMore(container);

    expect(within(container).getByText("React · TypeScript")).toBeVisible();
  });

  it("names each More control with role, company, and dates", () => {
    const container = renderExperienceTimeline([
      earlierAcmeExpandableFixture,
      laterAcmeExpandableFixture,
    ]);

    expect(moreControlNames(container)).toEqual([
      `More, ${experienceDisclosureSubject(laterAcmeExpandableFixture)}`,
      `More, ${experienceDisclosureSubject(earlierAcmeExpandableFixture)}`,
    ]);
  });
});
