import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import {
  BRAND_COLOR,
  buildJsonLdGraph,
  getEmployerDescription,
  getKeywords,
  JOB_TITLE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const ensureStatic = "navigation";

export const viewport: Viewport = {
  themeColor: BRAND_COLOR,
};

const fontSans = Plus_Jakarta_Sans({
  variable: "--font-sans-family",
  subsets: ["latin"],
});

const fontDisplay = Newsreader({
  variable: "--font-display-family",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const fontMono = JetBrains_Mono({
  variable: "--font-mono-family",
  subsets: ["latin"],
});

const description = getEmployerDescription();
const title = `${SITE_NAME}, ${JOB_TITLE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title,
  description,
  keywords: getKeywords(),
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: SITE_URL },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "profile",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildJsonLdGraph();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable} antialiased`}
    >
      <body className="min-h-svh selection:bg-primary/15 selection:text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,color-mix(in_oklab,var(--primary)_7%,transparent),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,color-mix(in_oklab,var(--primary)_11%,transparent),transparent)]"
          />
          <Navbar />
          <main className="mx-auto max-w-5xl px-6 sm:px-8">{children}</main>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
