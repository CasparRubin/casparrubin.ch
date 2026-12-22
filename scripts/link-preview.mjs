// Takes app/opengraph-image.png from the running site, so the link preview
// always matches the design. Usage: node scripts/link-preview.mjs [url]
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:3000";
const HOST = "casparrubin.ch";

const browser = await chromium.launch();
try {
  // 800x420 at 1.5x gives 1200x630 with patterns coarse enough to survive the
  // downscaling that chat apps and social networks apply.
  const page = await browser.newPage({
    viewport: { width: 800, height: 420 },
    deviceScaleFactor: 1.5,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
      header, nextjs-portal { display: none !important; }
      [data-slot="photo-stage"] > :first-child {
        margin-top: 0 !important;
        min-height: 0 !important;
      }
    `,
  });
  await page
    .locator('[data-slot="photo-controls"]')
    .evaluate((element, host) => {
      const label = document.createElement("p");
      label.textContent = host;
      label.className = "self-center px-10 text-lg font-semibold";
      element.replaceWith(label);
    }, HOST);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "app/opengraph-image.png" });
} finally {
  await browser.close();
}
