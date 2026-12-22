import { expect, test } from "@playwright/test";

import { EMAIL_ADDRESS, getPhotos } from "./helpers";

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
      name: "Switch theme",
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
    const photos = getPhotos(page);
    await expect(photos).toContainText("1 / 8");

    await photos.getByRole("button", { name: "Next photo" }).click();
    await expect(photos).toContainText("2 / 8");

    await photos.getByRole("button", { name: "Previous photo" }).click();
    await photos.getByRole("button", { name: "Previous photo" }).click();
    await expect(photos).toContainText("8 / 8");
  });

  test("work timeline plays in view and replays", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const work = page.getByRole("region", { name: "Experience" });
    const timeline = work.locator("[data-timeline]");
    const getProgress = () =>
      timeline
        .locator(".sweep-line")
        .first()
        .evaluate((line) => Number(line.getAnimations()[0].currentTime));

    await work.getByRole("listitem").last().scrollIntoViewIfNeeded();
    await expect(timeline).toHaveAttribute("data-playing");
    await expect.poll(getProgress).toBeGreaterThan(1000);

    await work.getByRole("button", { name: "Replay timeline" }).click();
    expect(await getProgress()).toBeLessThan(1000);
  });

  test("signal splits to start the timeline and Helvety", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    const signal = page.locator('[data-slot="signal"]');
    const toChart = signal.locator('[data-target="chart"]');
    const toHelvety = signal.locator('[data-target="helvety"]');
    const timeline = page.locator("[data-timeline]");
    const helvety = page.locator('[data-slot="helvety-logo"]');

    // Arrives next to the photo and waits there until the chart is in view.
    await expect(toChart).toHaveCSS("opacity", "1");
    await page.waitForTimeout(1500);
    await expect(toChart).toHaveCSS("opacity", "1");
    await expect(toHelvety).toHaveCSS("opacity", "0");
    await expect(timeline).not.toHaveAttribute("data-playing");

    await timeline.getByRole("listitem").last().scrollIntoViewIfNeeded();
    await expect(toHelvety).toHaveCSS("opacity", "1");
    await expect(timeline).toHaveAttribute("data-playing");
    await expect(toChart).toHaveCSS("opacity", "0");
    await expect(helvety).not.toHaveAttribute("data-playing");

    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect(helvety).toHaveAttribute("data-playing");
    await expect(toHelvety).toHaveCSS("opacity", "0");
  });

  test("wide screens show Helvety next to the timeline", async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1000 });
    await page.goto("/");
    const timeline = page.locator("[data-timeline]");
    const helvety = page.getByRole("region", { name: "Helvety" });
    const timelineBox = (await timeline.boundingBox())!;
    const helvetyBox = (await helvety.boundingBox())!;
    expect(helvetyBox.x).toBeGreaterThanOrEqual(
      timelineBox.x + timelineBox.width - 1
    );
    expect(helvetyBox.y).toBeLessThan(timelineBox.y);

    // Both are in view, so the signal reaches them without scrolling.
    await expect(timeline).toHaveAttribute("data-playing");
    await expect(page.locator('[data-slot="helvety-logo"]')).toHaveAttribute(
      "data-playing"
    );
  });

  test("all columns line up with the letters of the name", async ({ page }) => {
    for (const width of [768, 1024, 1280, 1440, 1536, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const offsets = await page.evaluate(() => {
        const find = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect();
        const name = find('[data-slot="name-line"]');
        // The name has 20 letters and spaces, each fills one cell.
        const cell = name.width / 20;
        const lines = {
          sheet: find('[data-slot="signal"]').left,
          sheetEnd: find('[data-slot="signal"]').right,
          theme: find("header button").left,
          photos: find('[aria-label="Photos"]').left,
          timeline: find("[data-timeline]").left,
          helvety: find('[aria-label="Helvety"]').left,
        };
        return Object.entries(lines).map(([line, x]) => {
          const cells = (x - name.left) / cell;
          return { line, off: Math.abs(cells - Math.round(cells)) * cell };
        });
      });
      for (const { line, off } of offsets) {
        expect(off, `${line} at ${width}px`).toBeLessThan(0.1);
      }
    }
  });

  test("signal comes by again after a while and redraws only the logo", async ({
    page,
  }) => {
    await page.clock.install();
    await page.setViewportSize({ width: 1536, height: 1340 });
    await page.goto("/");
    const countRefreshes = () =>
      page.evaluate(
        () =>
          document.getAnimations().filter(({ id }) => id === "refresh").length
      );
    const line = page.locator(".sweep-line").first();
    const isDrawn = () =>
      line.evaluate(
        (element) => element.getAnimations()[0].playState === "finished"
      );

    await expect.poll(isDrawn, { timeout: 10_000 }).toBe(true);
    expect(await countRefreshes()).toBe(0);

    await page.clock.runFor(1000);
    await page.clock.runFor(8000);
    await expect.poll(countRefreshes).toBeGreaterThan(0);
    const clipPath = () =>
      page
        .locator(".logo-fill")
        .evaluate((element) => getComputedStyle(element).clipPath);
    await expect.poll(clipPath).toBe("inset(0px 0px 0px 100%)");
    expect(await isDrawn()).toBe(true);
    // Filled in and cleaned up at the end.
    await expect.poll(countRefreshes, { timeout: 10_000 }).toBe(0);
    expect(await clipPath()).toMatch(/^inset\((0(px|%) ?)+\)$/);
  });

  test("lines draw once they scroll into view", async ({ page }) => {
    const footer = page.getByRole("contentinfo");
    await expect(footer).not.toHaveAttribute("data-drawn");

    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toHaveAttribute("data-drawn");
  });
});

test.describe("responsive layout", () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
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
});
