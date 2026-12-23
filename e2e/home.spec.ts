import { expect, test } from "@playwright/test";

import { EMAIL, EMPLOYERS, JOB_TITLE, PHOTOS, SITE_NAME } from "../lib/site";

test("shows all content without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  await expect(page).toHaveTitle(`${SITE_NAME}, ${JOB_TITLE}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE_NAME);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Work",
    "Home & family",
    "Free time",
    "Contact",
  ]);
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(
    EMPLOYERS.length
  );
  await expect(page.getByRole("link", { name: EMAIL })).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(PHOTOS.length);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 1280]) {
  test(`fits ${width}px and loads the last photo`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const photo = page.locator("main img").last();
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  });
}

test("takes the colour of the photo in view", async ({ page }) => {
  const hexToRgb = (hex: string) =>
    `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
  await page.goto("/");

  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", hexToRgb(PHOTOS[0].tone));
  await page
    .getByRole("list", { name: "Photos" })
    .evaluate((strip) =>
      strip.scrollTo({ left: strip.scrollWidth, behavior: "instant" })
    );
  await expect(body).toHaveCSS(
    "background-color",
    hexToRgb(PHOTOS[PHOTOS.length - 1].tone)
  );
});

test("serves metadata files", async ({ request }) => {
  for (const path of [
    "/robots.txt",
    "/sitemap.xml",
    "/manifest.webmanifest",
    "/llms.txt",
    "/icon.png",
    "/opengraph-image.png",
  ]) {
    expect((await request.get(path)).ok(), path).toBe(true);
  }
});
