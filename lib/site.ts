/** The live site redirects casparrubin.ch to www, so www is canonical. */
export const SITE_URL = "https://www.casparrubin.ch";
export const SITE_NAME = "Caspar Camille Rubin";
export const JOB_TITLE = "Software Architect & Process Automation Engineer";
export const EMAIL = "caspar@helvety.com";
/** ISO date updated when public site content changes. */
export const SITE_LAST_MODIFIED = "2026-12-23";

export const INTRO =
  "I work at the University of Zürich and live in Basel. I build software and automate processes.";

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
