import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import {
  buildJsonLdGraph,
  DESCRIPTION,
  getKeywords,
  JOB_TITLE,
  NAME,
  PHOTOS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const viewport: Viewport = { themeColor: PHOTOS[0].tone };

const font = Mona_Sans({ subsets: ["latin"], axes: ["wdth"] });

const title = `${SITE_NAME}, ${JOB_TITLE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title,
  description: DESCRIPTION,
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
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "profile",
    firstName: NAME.first,
    lastName: NAME.last,
    username: "CasparRubin",
  },
  category: "technology",
  twitter: {
    card: "summary_large_image",
    title,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={font.className}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildJsonLdGraph()),
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
