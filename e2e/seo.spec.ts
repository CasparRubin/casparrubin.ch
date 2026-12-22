import { expect, test } from "@playwright/test";

import {
  BRAND_COLOR,
  getManifestDescription,
  SITE_LAST_MODIFIED,
  SITE_URL,
} from "../lib/site";

import { SITE_NAME } from "./helpers";

test.describe("SEO and metadata routes", () => {
  test("robots.txt allows crawlers and references sitemap", async ({
    page,
  }) => {
    const res = await page.goto("/robots.txt");
    expect(res?.ok()).toBeTruthy();

    const body = page.locator("body");
    await expect(body).toContainText(/User-Agent/i);
    await expect(body).toContainText(/Allow: \//i);
    await expect(body).toContainText(`${SITE_URL}/sitemap.xml`);
    await expect(body).toContainText("GPTBot");
    await expect(body).toContainText("ClaudeBot");
  });

  test("sitemap is valid XML with canonical home URL", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.ok()).toBeTruthy();

    const text = await res.text();
    expect(text).toContain('<?xml version="1.0"');
    expect(text).toContain("<urlset");
    expect(text).toContain(`<loc>${SITE_URL}</loc>`);
    expect(text).toContain(`<lastmod>${SITE_LAST_MODIFIED}`);
    expect(text).toContain("<changefreq>monthly</changefreq>");
    expect(text).toContain("<priority>1</priority>");
  });

  test("web manifest exposes app metadata", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.ok()).toBeTruthy();

    const json = (await res.json()) as {
      name: string;
      short_name: string;
      description: string;
      start_url: string;
      display: string;
      theme_color: string;
      icons?: Array<{ src: string; type?: string }>;
    };

    expect(json.name).toBe(SITE_NAME);
    expect(json.short_name).toBe("Caspar Rubin");
    expect(json.description).toBe(getManifestDescription());
    expect(json.start_url).toBe("/");
    expect(json.display).toBe("standalone");
    expect(json.theme_color).toBe(BRAND_COLOR);
    expect(json.icons?.[0]?.src).toBe("/icon.png");
  });

  test("link preview image is a PNG of the declared size", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const meta = (property: string) =>
      page.locator(`meta[property="${property}"]`).getAttribute("content");
    expect(await meta("og:image:width")).toBe("1200");
    expect(await meta("og:image:height")).toBe("630");
    expect(await meta("og:image:alt")).toContain(SITE_NAME);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /opengraph-image/
    );

    const { pathname, search } = new URL((await meta("og:image"))!);
    const res = await request.get(pathname + search);
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["content-type"]).toContain("image/png");
  });

  test("favicon icon route is reachable", async ({ request }) => {
    const res = await request.get("/icon.png");
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["content-type"]).toContain("image");
  });
});
