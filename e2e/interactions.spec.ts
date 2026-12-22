import { expect, test } from "@playwright/test";

import { EMAIL_ADDRESS, EMPLOYER, getPhotoStage } from "./helpers";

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

  test("photos advance with the next control and wrap around", async ({
    page,
  }) => {
    const stage = getPhotoStage(page);
    await expect(stage).toContainText("1 / 8");

    await stage.getByRole("button", { name: "Next photo" }).click();
    await expect(stage).toContainText("2 / 8");

    await stage.getByRole("button", { name: "Previous photo" }).click();
    await stage.getByRole("button", { name: "Previous photo" }).click();
    await expect(stage).toContainText("8 / 8");
  });

  test("photos advance on their own until paused", async ({ page }) => {
    const stage = getPhotoStage(page);
    await expect(stage).toContainText("2 / 8", { timeout: 9000 });

    await stage.getByRole("button", { name: "Pause animation" }).click();
    await page.waitForTimeout(7500);
    await expect(stage).toContainText("2 / 8");
  });

  test("photos stay still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const stage = getPhotoStage(page);
    await page.waitForTimeout(7500);
    await expect(stage).toContainText("1 / 8");
    await expect(
      stage.getByRole("button", { name: "Pause animation" })
    ).toHaveCount(0);

    await stage.getByRole("button", { name: "Next photo" }).click();
    await expect(stage).toContainText("2 / 8");
  });

  test("color control reports its state", async ({ page }) => {
    const color = getPhotoStage(page).getByRole("button", {
      name: "Show photos in color",
    });
    await expect(color).toHaveAttribute("aria-pressed", "false");
    await color.click();
    await expect(color).toHaveAttribute("aria-pressed", "true");
  });

  test("photo slice sort scrambles, swaps slices, and exits cleanly", async ({
    page,
  }) => {
    const stage = getPhotoStage(page);

    await stage
      .getByRole("button", { name: "Scramble photo slices to sort" })
      .click();

    const slices = stage.locator('[data-slot="photo-slices"] button');
    await expect(slices).toHaveCount(4);
    await expect(stage).toContainText("Swaps 0");

    await slices.nth(0).click();
    await expect(slices.nth(0)).toHaveAttribute("aria-pressed", "true");
    await slices.nth(1).click();

    await expect(stage).toContainText("Swaps 1");

    await stage.getByRole("button", { name: "Exit photo sort" }).click();
    await expect(stage.locator('[data-slot="photo-slices"]')).toHaveCount(0);
    await expect(
      stage.getByRole("button", { name: "Scramble photo slices to sort" })
    ).toBeVisible();
  });
});

test.describe("responsive layout", () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [2560, 1440],
  ]) {
    test(`fits ${width}x${height} without horizontal overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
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
  }

  test("photo controls are on the first screen of a phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Next photo" })
    ).toBeInViewport({ ratio: 1 });
  });

  test("timeline runs down on phones and across on wide screens", async ({
    page,
  }) => {
    const jobs = page
      .getByRole("list", { name: "Work experience" })
      .getByRole("listitem");
    const getTops = async () => {
      const oldest = await jobs
        .first()
        .getByText("Kilchenmann AG")
        .boundingBox();
      const newest = await jobs.last().getByText(EMPLOYER).boundingBox();
      return { oldest: oldest!.y, newest: newest!.y };
    };

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(jobs).toHaveCount(4);
    const phone = await getTops();
    expect(phone.newest).toBeLessThan(phone.oldest);

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(jobs).toHaveCount(4);
    const desktop = await getTops();
    expect(desktop.newest).toBeGreaterThan(desktop.oldest);
  });
});
