import { expect, test } from "@playwright/test";

import {
  BEFORE_WORK,
  EMAIL,
  EMPLOYERS,
  LINKS,
  PAGE_TITLE,
  PROJECTS,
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
  await expect(page.getByText(BEFORE_WORK.employers.join(" / "))).toBeVisible();
  for (const { name, get, source } of PROJECTS) {
    await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
    for (const { label, href, fileType } of get) {
      const link = page.getByRole("link", {
        name: fileType ? `Download for ${label}` : label,
        exact: true,
      });
      const actual = await link.getAttribute("href");
      // Falls back to the release page when GitHub is unavailable.
      if (fileType && actual !== href)
        expect(actual).toMatch(
          new RegExp(`/releases/download/.+${fileType.replace(".", "\\.")}$`)
        );
      else expect(actual).toBe(href);
    }
    await expect(
      page.getByRole("link", { name: `${name} source code` })
    ).toHaveAttribute("href", source);
  }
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

test("follows the system theme and can be toggled", async ({ page }) => {
  const html = page.locator("html");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(html).toHaveClass(/dark/);

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(html).not.toHaveClass(/dark/);
  await page.reload();
  await expect(html).not.toHaveClass(/dark/);
});

test("follows a light system theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("falls back to dark without a theme script", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await context.close();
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
