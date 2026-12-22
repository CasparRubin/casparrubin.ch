// Takes app/opengraph-image.png from the running site, so the link preview
// always matches the design. Usage: node scripts/link-preview.mjs [url]
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:3000";

const browser = await chromium.launch();
try {
  // 800x420 at 1.5x gives 1200x630 with text large enough for small previews.
  const page = await browser.newPage({
    viewport: { width: 800, height: 420 },
    deviceScaleFactor: 1.5,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
      :root { --cell: 19.2px !important; }
      header button, [aria-label="About me"] li:nth-child(n + 3), footer, section:not([aria-label="About me"], [aria-label="Photos"]), nextjs-portal {
        display: none !important;
      }
      *::before, *::after, .ruler { display: none !important; }
      body > div { background: none !important; }
      header, [data-slot="intro"] > div { max-width: 450px; }
      [data-slot="name"] { white-space: nowrap; }
      header p { padding: 0 !important; white-space: nowrap; }
      section[aria-label="Photos"] {
        position: fixed; top: 0; right: 0; width: 315px;
      }
    `,
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "app/opengraph-image.png" });
} finally {
  await browser.close();
}
