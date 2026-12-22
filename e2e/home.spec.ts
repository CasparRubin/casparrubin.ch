import { expect, test } from "@playwright/test";

import {
  COLORS,
  getEmployerDescription,
  JOB_TITLE,
  SITE_URL,
} from "../lib/site";

import {
  EMAIL_ADDRESS,
  EMPLOYER,
  EXTERNAL_LINKS,
  expectHomeIdentity,
  getPhotos,
} from "./helpers";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders identity and profile content", async ({ page }) => {
    await expectHomeIdentity(page);

    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("banner")).toContainText(
      "Nicknames: Cämi and Cäspi for Caspar, Lili for Camille"
    );
    await expect(page.getByRole("main")).toBeVisible();

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 2 })).toHaveText([
      "Home & family",
      "Work",
      "Free time",
    ]);

    const about = page.getByRole("region", { name: "Home & family" });
    await expect(about).toContainText(/Born in 1991 \(\d+\)/);
    await expect(about).toContainText("Married in 2022");
    await expect(about).toContainText(/One daughter \(\d+\)/);
    await expect(about).toContainText(/One dog \(\d+\)/);
    await expect(about).toContainText("Living in Basel");

    const work = page.getByRole("region", { name: "Work" });
    await expect(work).toContainText(`Working at the ${EMPLOYER}`);
    const companies = work.locator("ol > li");
    await expect(companies).toHaveCount(5);
    await expect(companies.first()).toContainText("before 2015-10");
    await expect(companies.first()).toContainText("Studies");

    // Jobs at the same company share a row with the total and their own dates.
    const kilchenmann = companies.nth(1);
    await expect(kilchenmann).toContainText("Kilchenmann AG");
    await expect(kilchenmann).toContainText("2015-10 to 2020-10");
    await expect(kilchenmann).toContainText("5y 1m");
    const jobs = kilchenmann.getByRole("listitem");
    await expect(jobs).toHaveCount(2);
    await expect(jobs.first()).toContainText("2015-10 to 2016-12");
    await expect(jobs.first()).toContainText("1y 3m");

    await expect(companies.last()).toContainText(EMPLOYER);
    await expect(companies.last()).toContainText("2026-08 to now");

    const helvety = page.getByRole("region", { name: "Free time" });
    await expect(helvety).toContainText("Building Helvety");
    await expect(helvety).toContainText("Private startup");
    await expect(
      helvety.getByRole("img", { name: "Helvety logo" })
    ).toBeVisible();
    await expect(
      helvety.getByRole("link", { name: "Screen Tools" })
    ).toHaveAttribute(
      "href",
      "https://helvety.com/solutions/helvety-screen-tools"
    );

    const photos = getPhotos(page);
    await expect(
      photos.getByRole("img", { name: "Caspar Camille Rubin" })
    ).toBeVisible();
    await expect(photos).toContainText("Photo 1 / 8");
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
    await expect(
      page.locator('meta[name="theme-color"][media*="light"]')
    ).toHaveAttribute("content", COLORS.paper);
    await expect(
      page.locator('meta[name="theme-color"][media*="dark"]')
    ).toHaveAttribute("content", COLORS.ink);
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
