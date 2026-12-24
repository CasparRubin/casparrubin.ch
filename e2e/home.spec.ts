import { expect, test } from "@playwright/test";

import {
  EMAIL,
  EMPLOYERS,
  LINKS,
  PAGE_TITLE,
  SITE_NAME,
  SITE_URL,
} from "../lib/site";

test("shows all content without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  await expect(page).toHaveTitle(PAGE_TITLE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE_NAME);

  await expect(page.getByRole("banner").getByRole("link")).toHaveCount(0);
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: EMAIL })).toBeVisible();
  for (const [name, href] of [
    ["GitHub", LINKS.github],
    ["LinkedIn", LINKS.linkedin],
  ]) {
    const link = footer.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveText("");
  }

  for (const { name, unit, roles } of EMPLOYERS) {
    const employer = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name }) });
    await expect(employer.getByText(unit.join(" / "))).toBeVisible();
    for (const { title } of roles)
      await expect(employer.getByText(title, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("Studies", { exact: true })).toBeVisible();
  for (const [name, href] of [
    ["helvety.com", LINKS.helvety],
    ["Helvety on GitHub", LINKS.helvetyGithub],
  ])
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      href
    );
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 639, 640, 768, 1280, 2560]) {
  test(`fits ${width}px and loads all images`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    for (const image of await page.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  });
}

test("is dark even with a light system theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(10, 10, 10)"
  );
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
    "content",
    "dark"
  );
});

test("serves metadata files", async ({ request }) => {
  for (const path of [
    "/robots.txt",
    "/sitemap.xml",
    "/manifest.webmanifest",
    "/llms.txt",
    "/icon.png",
    "/apple-icon.png",
    "/opengraph-image.png",
  ]) {
    expect((await request.get(path)).ok(), path).toBe(true);
  }
});

test("has consistent SEO tags", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    SITE_URL
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    SITE_URL
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveCount(1);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    `<loc>${SITE_URL}</loc>`
  );
  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const types = JSON.parse(jsonLd!)["@graph"].map(
    (node: { "@type": string }) => node["@type"]
  );
  expect(types).toEqual(["WebSite", "ProfilePage", "Person", "Organization"]);
});
