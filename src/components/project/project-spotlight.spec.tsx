import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  coreContentElements,
  expandableProjectFixture,
  expectedBulletTexts,
  expectedExpandedBulletTexts,
  FIXTURE_TECHNOLOGY_LINE,
  projectFixture,
  renderedBulletTexts,
  renderProjectSpotlight,
} from "@/components/project/project-spotlight.harness";
import {
  activateLess,
  activateMore,
  expectExpandedBulletsHidden,
  expectExpandedBulletsVisible,
  lessControl,
  moreControl,
  toggleButton,
} from "@/components/shared/bullets/expanded-bullets.harness";

import { projectDisclosureSubject } from "@/lib/disclosure-subject";

describe("ProjectSpotlight", () => {
  it("renders the project name as a heading", () => {
    const container = renderProjectSpotlight();

    expect(
      within(container).getByRole("heading", { name: projectFixture.name }),
    ).toBeInTheDocument();
  });

  it("renders start and end months", () => {
    const container = renderProjectSpotlight();

    expect(
      container.querySelector('time[datetime="2024-01"]'),
    ).toHaveTextContent("Jan 2024");
    expect(
      container.querySelector('time[datetime="2024-12"]'),
    ).toHaveTextContent("Dec 2024");
  });

  it("renders the one-line summary", () => {
    const container = renderProjectSpotlight();

    expect(
      within(container).getByText(projectFixture.summary),
    ).toBeInTheDocument();
  });

  it("links the project URL", () => {
    const container = renderProjectSpotlight();

    expect(
      within(container).getByRole("link", { name: projectFixture.url }),
    ).toHaveAttribute("href", projectFixture.url);
  });

  it("opens the project link in a new tab", () => {
    const container = renderProjectSpotlight();

    expect(
      within(container).getByRole("link", { name: projectFixture.url }),
    ).toHaveAttribute("target", "_blank");
  });

  it("renders technologies as one tech line", () => {
    const container = renderProjectSpotlight();

    expect(
      within(container).getByText(FIXTURE_TECHNOLOGY_LINE),
    ).toBeInTheDocument();
  });

  it("renders each visible bullet", () => {
    const container = renderProjectSpotlight(projectFixture);

    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts(projectFixture),
    );
  });

  it("omits a toggle when there are no expanded bullets", () => {
    const container = renderProjectSpotlight(projectFixture);

    expect(toggleButton(container)).toBeNull();
  });

  it("keeps only visible bullets until More is activated", () => {
    const container = renderProjectSpotlight(expandableProjectFixture);

    expect(moreControl(container)).toHaveAccessibleName(
      `More, ${projectDisclosureSubject(expandableProjectFixture)}`,
    );
    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts(expandableProjectFixture),
    );
    expectExpandedBulletsHidden(
      container,
      expandableProjectFixture.expandedBullets,
    );
  });

  it("keeps the name, summary, link, and tech line visible while collapsed", () => {
    const container = renderProjectSpotlight(expandableProjectFixture);

    coreContentElements(container).forEach((element) => {
      expect(element).toBeVisible();
    });
  });

  it("reveals expanded bullets after More is activated", () => {
    const container = renderProjectSpotlight(expandableProjectFixture);

    activateMore(container);

    expect(lessControl(container)).toBeInTheDocument();
    expect(renderedBulletTexts(container)).toEqual([
      ...expectedBulletTexts(expandableProjectFixture),
      ...expectedExpandedBulletTexts(expandableProjectFixture),
    ]);
    expectExpandedBulletsVisible(
      container,
      expandableProjectFixture.expandedBullets,
    );
  });

  it("hides expanded bullets again after Less is activated", () => {
    const container = renderProjectSpotlight(expandableProjectFixture);

    activateMore(container);
    activateLess(container);

    expect(moreControl(container)).toBeInTheDocument();
    expect(renderedBulletTexts(container)).toEqual(
      expectedBulletTexts(expandableProjectFixture),
    );
    expectExpandedBulletsHidden(
      container,
      expandableProjectFixture.expandedBullets,
    );
  });

  it("keeps the name, summary, link, and tech line visible while expanded", () => {
    const container = renderProjectSpotlight(expandableProjectFixture);

    activateMore(container);

    coreContentElements(container).forEach((element) => {
      expect(element).toBeVisible();
    });
  });
});
