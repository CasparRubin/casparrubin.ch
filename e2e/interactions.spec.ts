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

  test("photo gallery shows all fourteen photos", async ({ page }) => {
    const images = getPhotos(page).getByRole("img");
    await expect(images).toHaveCount(14);
    await expect(images.first()).toBeVisible();
    await expect(images.last()).toBeVisible();
  });

  test("work timeline plays in view and replays", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const work = page.getByRole("region", { name: "Work" });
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

  test("scroll-reactive orange trace advances and activates sections", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto("/");
    const signal = page.locator('[data-slot="signal"]');
    const head = signal.locator('[data-target="head"]');
    const timeline = page.locator("[data-timeline]");
    const helvety = page.locator('[data-slot="helvety-logo"]');

    await expect(head).toHaveCSS("opacity", "1");

    await timeline.getByRole("listitem").last().scrollIntoViewIfNeeded();
    await expect(timeline).toHaveAttribute("data-playing");

    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect(helvety).toHaveAttribute("data-playing");
  });

  test("the three sections are stacked cleanly at all widths", async ({
    page,
  }) => {
    for (const width of [768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 2200 });
      await page.goto("/");
      const boxes = await Promise.all(
        ["#private", "#work", "#free-time"].map(
          async (id) => (await page.locator(id).boundingBox())!
        )
      );
      for (const index of [1, 2]) {
        const previous = boxes[index - 1];
        expect(boxes[index].y).toBeCloseTo(previous.y + previous.height, 0);
        expect(boxes[index].width).toBeCloseTo(boxes[0].width, 0);
      }
    }

    // All are in view, so the trace reaches both ends without scrolling.
    await expect(page.locator("[data-timeline]")).toHaveAttribute(
      "data-playing"
    );
    await expect(page.locator('[data-slot="helvety-logo"]')).toHaveAttribute(
      "data-playing"
    );
  });

  test("the outer sheet and theme toggle line up with the letters of the name", async ({
    page,
  }) => {
    // The line at the name moves while it is drawn, so measure without motion.
    await page.emulateMedia({ reducedMotion: "reduce" });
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
