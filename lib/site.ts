/** The live site redirects casparrubin.ch to www, so www is canonical. */
export const SITE_URL = "https://www.casparrubin.ch";
export const SITE_NAME = "Caspar Camille Rubin";
export const JOB_TITLE = "Software Architect & Process Automation Engineer";
export const EMAIL = "caspar@helvety.com";
/** ISO date updated when public site content changes. */
export const SITE_LAST_MODIFIED = "2026-12-24";

export const PAGE_TITLE = `${SITE_NAME} | Software Architect in Basel`;

export const DESCRIPTION =
  "Caspar Rubin is a software architect and process automation engineer in Basel, Switzerland. Works at the University of Zürich and is the founder of Helvety.";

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

export type Employer = {
  name: string;
  /** Where in the company, from the largest unit to the smallest. */
  unit: readonly string[];
  roles: readonly Role[];
};

/** Employers and their roles, newest first. */
export const EMPLOYERS: readonly Employer[] = [
  {
    name: "University of Zürich",
    unit: ["Faculty of Medicine"],
    roles: [{ title: "Software & Automation Engineer", from: "2026-08" }],
  },
  {
    name: "ETH Zürich",
    unit: ["IT Services", "Corporate Centre", "Portfolio Management"],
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
    unit: [
      "Digitalisation & ICT",
      "Platform Services",
      "Communication & Collaboration",
    ],
    roles: [
      { title: "System Engineer M365", from: "2023-10", to: "2024-06" },
      { title: "System Engineer SharePoint", from: "2020-11", to: "2023-10" },
    ],
  },
  {
    name: "Kilchenmann AG",
    unit: ["Client: Novartis AG", "Unified Communications & Collaboration"],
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

export type Logo = { src: string; width: number; height: number };

/** Stands still next to the carousel, as wide as the dates in the timeline. */
export const CURRENT_LOGO: Logo = {
  src: "/logos/uzh.svg",
  width: 112,
  height: 38,
};

/**
 * Past employers in the carousel. The display size in pixels is tuned so that
 * all of them look equally large. The widths add up to a multiple of 4, so that
 * the loop restarts on a whole screen pixel at 125% and 150% display scaling
 * too.
 */
export const PAST_LOGOS: readonly Logo[] = [
  { src: "/logos/eth.svg", width: 120, height: 20 },
  { src: "/logos/usb.svg", width: 146, height: 25 },
  { src: "/logos/kilchenmann.svg", width: 118, height: 27 },
  { src: "/logos/lonza.svg", width: 116, height: 25 },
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
      knowsAbout: [
        "Software architecture",
        "Process automation",
        "Microsoft 365",
        "SharePoint",
        "Frontend development",
      ],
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
