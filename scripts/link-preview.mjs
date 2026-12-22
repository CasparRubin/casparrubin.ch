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
      header button, main h2, #private li:nth-child(n + 4), #work, #free-time, footer, nextjs-portal {
        display: none !important;
      }
      *::before, *::after, .ruler { display: none !important; }
      body > div { background: none !important; }
      header, #private ul { max-width: 450px; }
      #private, #private > div > div { display: block !important; }
      #private > div:first-child { display: none !important; }
      #private ul { padding-left: var(--cell) !important; row-gap: 1.5rem !important; }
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
