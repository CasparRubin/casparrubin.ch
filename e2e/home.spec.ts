import { expect, test } from "@playwright/test";

import {
  BRAND_COLOR,
  getEmployerDescription,
  JOB_TITLE,
  SITE_URL,
} from "../lib/site";

import {
  EMAIL_ADDRESS,
  EMPLOYER,
  EXTERNAL_LINKS,
  expectHomeIdentity,
  getPhotoStage,
} from "./helpers";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders identity and profile content", async ({ page }) => {
    await expectHomeIdentity(page);

    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();

    const timeline = page.getByRole("region", { name: "Timeline" });
    await expect(timeline).toContainText(/Born in 1991 \(\d+\)/);
    await expect(timeline).toContainText(/One dog \(\d+\)/);
    await expect(timeline).toContainText("Married in 2022");
    await expect(timeline).toContainText(/One daughter \(\d+\)/);

    const employers = timeline
      .getByRole("list", { name: "Work experience" })
      .getByRole("listitem");
    await expect(employers).toHaveCount(4);
    await expect(employers.first()).toContainText("Kilchenmann AG");
    await expect(employers.first()).toContainText("Oct 2015 to Dec 2016");
    await expect(employers.first()).toContainText("Jan 2017 to Oct 2020");
    await expect(employers.last()).toContainText(EMPLOYER);
    await expect(employers.last()).toContainText("Aug 2026 to today");

    const work = page.getByRole("region", { name: "Work" });
    await expect(work).toContainText(EMPLOYER);
    await expect(work).toContainText("live in Basel.");
    await expect(work).toContainText("Helvety");

    const stage = getPhotoStage(page);
    await expect(
      stage.getByRole("img", { name: "Caspar Camille Rubin" }).first()
    ).toBeVisible();
    await expect(page.getByText(/Photo \d+ \/ 8/).first()).toBeVisible();
  });

  test("hydrates without console or page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      // Vercel Analytics only serves its script from Vercel; locally it 404s.
      if (message.location().url.includes("_vercel/insights")) return;
      errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();
    await page.waitForLoadState("networkidle");

    expect(errors).toEqual([]);
  });

  test("navbar links home and exposes theme control", async ({ page }) => {
    await expect(
      page.getByRole("banner").getByRole("link", { name: /Caspar/i })
    ).toHaveAttribute("href", "/");
    await expect(
      page.getByRole("button", {
        name: /Switch to (light|dark) theme|Switch theme/,
      })
    ).toBeVisible();
  });

  test("external profile links use correct destinations", async ({ page }) => {
    for (const { label, href } of EXTERNAL_LINKS) {
      await expect(
        page.getByRole("link", { name: label }).first()
      ).toHaveAttribute("href", href);
    }
  });

  test("email copy button exposes the contact address", async ({ page }) => {
    const copyButton = page.getByRole("button", {
      name: `Copy ${EMAIL_ADDRESS} to clipboard`,
    });

    await expect(copyButton).toBeVisible();
    await expect(copyButton).toContainText(EMAIL_ADDRESS);
  });

  test("includes structured data for person and profile page", async ({
    page,
  }) => {
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();

    expect(jsonLd).toBeTruthy();

    const data = JSON.parse(jsonLd!) as {
      "@graph": Array<{
        "@type": string;
        "@id"?: string;
        name?: string;
        jobTitle?: string;
        mainEntity?: { "@id"?: string };
      }>;
    };

    const person = data["@graph"].find(
      (entry) => entry["@type"] === "Person"
    ) as
      | {
          "@id"?: string;
          name?: string;
          jobTitle?: string;
          description?: string;
          worksFor?: { name?: string };
        }
      | undefined;
    const profilePage = data["@graph"].find(
      (entry) => entry["@type"] === "ProfilePage"
    );

    expect(person?.name).toBe("Caspar Camille Rubin");
    expect(person?.jobTitle).toBe(JOB_TITLE);
    expect(person?.description).toContain(EMPLOYER);
    expect(person?.worksFor?.name).toBe(EMPLOYER);
    expect(person?.["@id"]).toBe(`${SITE_URL}/#person`);
    expect(profilePage).toBeTruthy();
    expect(profilePage?.mainEntity?.["@id"]).toBe(person?.["@id"]);
  });

  test("sets core SEO metadata", async ({ page }) => {
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      getEmployerDescription()
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      SITE_URL
    );
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      BRAND_COLOR
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      new RegExp(JOB_TITLE, "i")
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image"
    );
  });
});
