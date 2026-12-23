export const SITE_URL = "https://casparrubin.ch";
export const SITE_NAME = "Caspar Camille Rubin";
export const JOB_TITLE = "Software Architect & Process Automation Engineer";
export const EMAIL = "caspar@helvety.com";
/** ISO date updated when public site content changes. */
export const SITE_LAST_MODIFIED = "2026-12-23";

export const INTRO =
  "I work at the University of Zürich and live in Basel. I build software and automate processes.";

export const DESCRIPTION = `${JOB_TITLE} at the University of Zürich. Founder of Helvety.`;

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/caspar-camille-rubin",
  github: "https://github.com/CasparRubin",
  helvety: "https://helvety.com",
  helvetyGithub: "https://github.com/Helvety-by-Rubin",
} as const;

export type Role = {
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

/** The slug is the page under helvety.com/solutions. */
export const PROJECTS = [
  {
    name: "Maguna",
    text: "Run open-weight AI models on your own computer.",
    slug: "maguna",
    source: "https://github.com/Helvety-by-Rubin/Maguna",
  },
  {
    name: "Screen Tools",
    text: "Take screenshots, edit them and draw on the live screen.",
    slug: "helvety-screen-tools",
    source: "https://github.com/Helvety-by-Rubin/Screen-Tools",
  },
  {
    name: "Image Editor",
    text: "Annotate and resize images in the browser.",
    slug: "helvety-image-editor",
    source: "https://github.com/CasparRubin/helvety",
  },
  {
    name: "PDF Tools",
    text: "Merge, reorder, rotate and extract pages in the browser.",
    slug: "helvety-pdf",
    source: "https://github.com/CasparRubin/helvety",
  },
  {
    name: "Power Platform Configurator",
    text: "Browser extension for Power Automate and Power Apps.",
    slug: "helvety-power-platform-configurator",
    source:
      "https://github.com/Helvety-by-Rubin/Chromium-Browser-Extension-Power-Platform-Tools",
  },
  {
    name: "SPO Explorer",
    text: "Site switcher for SharePoint Online.",
    slug: "helvety-spo-explorer",
    source: "https://github.com/Helvety-by-Rubin/SharePoint-Online-Explorer",
  },
] as const;

export const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: SITE_URL,
  dateModified: SITE_LAST_MODIFIED,
  mainEntity: {
    "@type": "Person",
    name: SITE_NAME,
    alternateName: ["Cäspi", "Cämi", "Lili"],
    jobTitle: JOB_TITLE,
    description: DESCRIPTION,
    worksFor: { "@type": "Organization", name: EMPLOYERS[0].name },
    email: `mailto:${EMAIL}`,
    url: SITE_URL,
    image: `${SITE_URL}/portrait.webp`,
    sameAs: Object.values(LINKS),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Basel",
      addressCountry: "CH",
    },
  },
};
