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
    await expect(photos).toContainText("1 / 8", { useInnerText: true });

    await photos.getByRole("button", { name: "Next photo" }).click();
    await expect(photos).toContainText("2 / 8", { useInnerText: true });

    await photos.getByRole("button", { name: "Previous photo" }).click();
    await photos.getByRole("button", { name: "Previous photo" }).click();
    await expect(photos).toContainText("8 / 8", { useInnerText: true });
  });

  test("wide screens show several photos at once", async ({ page }) => {
    const images = getPhotos(page).getByRole("img");
    await expect(images).toHaveCount(1);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(images).toHaveCount(3);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(images).toHaveCount(4);
    await getPhotos(page)
      .getByRole("button", { name: "Previous photo" })
      .click();
    await expect(images).toHaveCount(4);
    await expect(getPhotos(page)).toContainText("8 / 8", {
      useInnerText: true,
    });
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

  test("the three sections are stacked and share their columns", async ({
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
      const contents = await Promise.all(
        ["#private", "#work", "#free-time"].map(
          async (id) =>
            (await page.locator(`${id} > div`).last().boundingBox())!
        )
      );
      for (const index of [1, 2]) {
        const previous = boxes[index - 1];
        expect(boxes[index].y).toBeCloseTo(previous.y + previous.height, 0);
        expect(boxes[index].width).toBe(boxes[0].width);
        expect(contents[index].x).toBe(contents[0].x);
      }
    }

    // All are in view, so the signal reaches both ends without scrolling.
    await expect(page.locator("[data-timeline]")).toHaveAttribute(
      "data-playing"
    );
    await expect(page.locator('[data-slot="helvety-logo"]')).toHaveAttribute(
      "data-playing"
    );
  });

  test("all columns line up with the letters of the name", async ({ page }) => {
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
          photos: find('[aria-label="Photos"]').left,
          timeline: find("[data-timeline]").left,
          helvety: find('[data-slot="helvety-logo"]').left,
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

  test("signal comes by again after a while and redraws the logo", async ({
    page,
  }) => {
    await page.clock.install();
    await page.setViewportSize({ width: 1536, height: 2200 });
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
    await page.clock.runFor(5000);
    await expect.poll(countRefreshes).toBeGreaterThan(0);
    const clipPath = () =>
      page
        .locator(".logo-fill")
        .evaluate((element) => getComputedStyle(element).clipPath);
    await expect.poll(clipPath).toBe("inset(0px 0px 0px 100%)");
    expect(await isDrawn()).toBe(true);
    // Filled in and cleaned up at the end.
    // Checks every frame, as the next refresh follows soon.
    await page.waitForFunction(
      () =>
        document.getAnimations().every(({ id }) => id !== "refresh") &&
        /^inset\((0(px|%) ?)+\)$/.test(
          getComputedStyle(document.querySelector(".logo-fill")!).clipPath
        ),
      undefined,
      { timeout: 10_000 }
    );
  });

  test("photos change with the signal until the buttons are used", async ({
    page,
  }) => {
    // The timeline is out of view, so the signal still waits at the photos.
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto("/");
    const photos = getPhotos(page);
    const captions = (numbers: number[]) =>
      expect(photos.locator("p:visible")).toHaveText(
        numbers.map((number) => new RegExp(`Photo ${number} / 8`)),
        { timeout: 20_000 }
      );
    await captions([1, 2, 3]);
    await captions([4, 5, 6]);
    await expect(photos.locator(".photo-wipe[data-loaded]")).toHaveCount(3);
    await expect(photos.getByRole("img")).toHaveCount(3);
    await expect(page.locator("[data-timeline]")).not.toHaveAttribute(
      "data-playing"
    );

    await photos.getByRole("button", { name: "Next photo" }).click();
    await captions([5, 6, 7]);
    await photos.evaluate((section) => {
      (document.activeElement as HTMLElement).blur();
      section.dispatchEvent(new Event("refresh-photos"));
    });
    await captions([5, 6, 7]);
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
