/** The live site redirects casparrubin.ch to www, so www is canonical. */
export const SITE_URL = "https://www.casparrubin.ch";
export const SITE_NAME = "Caspar Camille Rubin";
export const JOB_TITLE = "Software Architect & Process Automation Engineer";
export const EMAIL = "caspar@helvety.com";
/** ISO date updated when public site content changes. */
export const SITE_LAST_MODIFIED = "2026-12-23";

export const PAGE_TITLE = `${SITE_NAME} | Software Architect in Basel`;

export const DESCRIPTION =
  "Caspar Rubin is a software architect and process automation engineer in Basel, Switzerland. Work experience and open source software by Helvety.";

export const HELVETY_TEXT =
  "Helvety is my private startup, built in my free time: local-first software, engineered in Switzerland. No accounts, no uploads, no analytics. Every tool is free and licensed under AGPL-3.0.";

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/caspar-camille-rubin",
  github: "https://github.com/CasparRubin",
  helvety: "https://helvety.com",
  helvetyGithub: "https://github.com/Helvety-by-Rubin",
} as const;

type Role = {
  title: string;
  /** YYYY-MM */
  from: string;
  /** YYYY-MM. Missing means the role is current. */
  to?: string;
};

export type Employer = { name: string; roles: readonly Role[] };

/** Employers and their roles, newest first. */
export const EMPLOYERS: readonly Employer[] = [
  {
    name: "University of Zürich",
    roles: [{ title: "Software & Automation Engineer", from: "2026-08" }],
  },
  {
    name: "ETH Zürich",
    roles: [
      {
        title: "Software & Automation Engineer",
        from: "2024-06",
        to: "2026-07",
      },
    ],
  },
  {
    name: "University Hospital Basel",
    roles: [
      { title: "System Engineer M365", from: "2023-10", to: "2024-06" },
      { title: "System Engineer SharePoint", from: "2020-11", to: "2023-10" },
    ],
  },
  {
    name: "Kilchenmann AG",
    roles: [
      {
        title: "IT Project Manager & Frontend Developer",
        from: "2017-01",
        to: "2020-10",
      },
      {
        title: "VIP Tech Support & Jr. IT Project Manager",
        from: "2015-10",
        to: "2016-12",
      },
    ],
  },
];

/** Fades out at the end of the timeline. */
export const BEFORE_WORK = "Studies";

export const SCREEN_TOOLS_RELEASE = {
  page: "https://github.com/Helvety-by-Rubin/Screen-Tools/releases/latest",
  api: "https://api.github.com/repos/Helvety-by-Rubin/Screen-Tools/releases/latest",
} as const;

type PlatformIcon =
  "windows" | "apple" | "linux" | "chrome" | "edge" | "browser";

type GetLink = {
  label: string;
  href: string;
  icon?: PlatformIcon;
  /** Links to this file of the newest release, see `lib/downloads.ts`. */
  fileType?: string;
};

export type Project = {
  name: string;
  type: string;
  text: string;
  features: readonly string[];
  platforms: readonly { name: string; icon: PlatformIcon }[];
  /** The page under helvety.com/solutions. */
  slug: string;
  get: readonly GetLink[];
  source: string;
};

export const PROJECTS: readonly Project[] = [
  {
    name: "Screen Tools",
    type: "Desktop app",
    text: "Take screenshots, edit them and draw on the live screen. Captures and edits stay on your device.",
    features: [
      "Freeze the screen and select a region with zoom and a magnifier",
      "Draw shapes, arrows and freehand on the live desktop",
      "Crop, blur, highlight and annotate in the built-in editor",
      "Browse all captures in a gallery grouped by date",
    ],
    platforms: [
      { name: "Windows 10/11", icon: "windows" },
      { name: "macOS 12+ (Apple Silicon)", icon: "apple" },
      { name: "Linux (X11)", icon: "linux" },
    ],
    slug: "helvety-screen-tools",
    get: [
      {
        label: "Windows",
        href: SCREEN_TOOLS_RELEASE.page,
        icon: "windows",
        fileType: "-setup.exe",
      },
      {
        label: "macOS",
        href: SCREEN_TOOLS_RELEASE.page,
        icon: "apple",
        fileType: ".dmg",
      },
      {
        label: "Linux",
        href: SCREEN_TOOLS_RELEASE.page,
        icon: "linux",
        fileType: ".AppImage",
      },
    ],
    source: "https://github.com/Helvety-by-Rubin/Screen-Tools",
  },
  {
    name: "PDF Tools",
    type: "Web app",
    text: "Put PDFs together and rearrange their pages. Files never leave your browser.",
    features: [
      "Merge PDFs and images into one document",
      "Reorder pages by dragging their thumbnails",
      "Rotate pages or extract them as separate PDFs",
      "Up to 100 MB and 200 pages per file",
    ],
    platforms: [{ name: "Any modern browser", icon: "browser" }],
    slug: "helvety-pdf",
    get: [{ label: "Open PDF Tools", href: "https://helvety.com/pdf" }],
    source: "https://github.com/CasparRubin/helvety",
  },
  {
    name: "Power Platform Configurator",
    type: "Browser extension",
    text: "Take control of the Power Automate designer and of model-driven Power Apps forms.",
    features: [
      "Always open flows in the classic or the new designer",
      "Turn off the Power Automate survey prompt",
      "Reveal hidden tabs, sections and controls on forms",
      "Enable disabled controls on forms",
    ],
    platforms: [
      { name: "Google Chrome 111+", icon: "chrome" },
      { name: "Microsoft Edge", icon: "edge" },
    ],
    slug: "helvety-power-platform-configurator",
    get: [
      {
        label: "Add to Chrome",
        href: "https://chromewebstore.google.com/detail/power-platform-configurat/mdneakhceachnimmejciaehnfjfabang",
      },
    ],
    source:
      "https://github.com/Helvety-by-Rubin/Chromium-Browser-Extension-Power-Platform-Tools",
  },
];

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["Caspar Rubin", "casparrubin.ch"],
      inLanguage: "en",
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#page`,
      url: SITE_URL,
      name: PAGE_TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      dateModified: SITE_LAST_MODIFIED,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      givenName: "Caspar",
      additionalName: "Camille",
      familyName: "Rubin",
      alternateName: ["Caspar Rubin", "Cäspi", "Cämi", "Lili"],
      jobTitle: JOB_TITLE,
      description: DESCRIPTION,
      url: SITE_URL,
      email: `mailto:${EMAIL}`,
      sameAs: [LINKS.github, LINKS.linkedin],
      worksFor: { "@type": "Organization", name: EMPLOYERS[0].name },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Basel",
        addressCountry: "CH",
      },
    },
    {
      "@type": "Organization",
      name: "Helvety",
      url: LINKS.helvety,
      sameAs: [LINKS.helvetyGithub],
      founder: { "@id": PERSON_ID },
    },
  ],
};
