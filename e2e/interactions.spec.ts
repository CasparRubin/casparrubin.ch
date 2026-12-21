import { expect, test } from "@playwright/test";

import { EMAIL_ADDRESS, getProfileCarousel } from "./helpers";

test.describe("interactive UI", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => {
      localStorage.setItem("theme", "light");

      let copiedText = "";
      const clipboard = {
        writeText: async (text: string) => {
          copiedText = text;
        },
        readText: async () => copiedText,
      };

      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: clipboard,
      });
    });
    await page.goto("/");
  });

  test("theme toggle switches between light and dark", async ({ page }) => {
    const html = page.locator("html");
    const toggle = page.getByRole("button", {
      name: /Switch to (light|dark) theme|Switch theme/,
    });

    await expect(toggle).toBeVisible();
    await expect(html).not.toHaveClass(/dark/);

    await toggle.click();
    await expect(html).toHaveClass(/dark/);

    await toggle.click();
    await expect(html).not.toHaveClass(/dark/);
  });

  test("email copy button writes address to clipboard", async ({ page }) => {
    const copyButton = page.getByRole("button", {
      name: `Copy ${EMAIL_ADDRESS} to clipboard`,
    });

    await copyButton.click();

    await expect(page.getByText("Copied!")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Email address copied to clipboard" })
    ).toBeVisible();

    await expect
      .poll(async () => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(EMAIL_ADDRESS);
  });

  test("profile carousel can advance with next control", async ({ page }) => {
    const carousel = getProfileCarousel(page);
    const track = carousel.locator('[data-slot="carousel-content"] > div');
    const initialTransform = await track.evaluate(
      (element) => getComputedStyle(element).transform
    );

    await carousel.getByRole("button", { name: "Next slide" }).click();

    await expect
      .poll(async () =>
        track.evaluate((element) => getComputedStyle(element).transform)
      )
      .not.toBe(initialTransform);
  });

  test("profile carousel respects reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const carousel = getProfileCarousel(page);
    await expect(carousel).toHaveAttribute("aria-label", "Profile photos");

    const track = carousel.locator('[data-slot="carousel-content"] > div');
    const initialTransform = await track.evaluate(
      (element) => getComputedStyle(element).transform
    );

    await page.waitForTimeout(4500);

    const laterTransform = await track.evaluate(
      (element) => getComputedStyle(element).transform
    );
    expect(laterTransform).toBe(initialTransform);

    await carousel.getByRole("button", { name: "Next slide" }).click();
    await expect
      .poll(async () =>
        track.evaluate((element) => getComputedStyle(element).transform)
      )
      .not.toBe(initialTransform);
  });

  test("photo slice sort scrambles, swaps slices, and exits cleanly", async ({
    page,
  }) => {
    const carousel = getProfileCarousel(page);

    await carousel
      .getByRole("button", { name: "Scramble photo slices to sort" })
      .click();

    const slices = carousel.locator('[data-slot="photo-slices"] button');
    await expect(slices).toHaveCount(4);
    await expect(carousel).toContainText("Swaps 0");

    await slices.nth(0).click();
    await expect(slices.nth(0)).toHaveAttribute("aria-pressed", "true");
    await slices.nth(1).click();

    await expect(carousel).toContainText("Swaps 1");

    await carousel.getByRole("button", { name: "Exit photo sort" }).click();
    await expect(carousel.locator('[data-slot="photo-slices"]')).toHaveCount(0);
    await expect(
      carousel.getByRole("button", { name: "Scramble photo slices to sort" })
    ).toBeVisible();
  });
});

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("shows the full name without horizontal overflow", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Caspar Camille Rubin"
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
  });
});
