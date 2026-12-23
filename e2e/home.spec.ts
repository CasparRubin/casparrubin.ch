import { expect, test } from "@playwright/test";

import { EMAIL, EMPLOYERS, JOB_TITLE, PROJECTS, SITE_NAME } from "../lib/site";

test("shows all content without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  await expect(page).toHaveTitle(`${SITE_NAME}, ${JOB_TITLE}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE_NAME);
  await expect(page.getByRole("link", { name: EMAIL })).toBeVisible();
  for (const { name, roles } of EMPLOYERS) {
    const employer = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name }) });
    for (const { title } of roles)
      await expect(employer.getByText(title, { exact: true })).toBeVisible();
  }
  for (const { name, source } of PROJECTS) {
    await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: `${name} source code` })
    ).toHaveAttribute("href", source);
  }
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1280]) {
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
