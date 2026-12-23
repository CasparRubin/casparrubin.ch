export const SITE_URL = "https://casparrubin.ch";
export const NAME = { first: "Caspar", middle: "Camille", last: "Rubin" };
export const NICKNAMES = { first: ["Cämi", "Cäspi"], middle: ["Lili"] };
export const SITE_NAME = `${NAME.first} ${NAME.middle} ${NAME.last}`;
export const JOB_ROLES = [
  "Software Architect",
  "Process Automation Engineer",
] as const;
export const JOB_TITLE = JOB_ROLES.join(" & ");
export const EMPLOYER = "University of Zürich";
export const EMAIL = "caspar@helvety.com";
/** ISO date updated when public site content changes. */
export const SITE_LAST_MODIFIED = "2026-12-23";
export const HOME_CITY = "Basel";

export const BIRTH_YEAR = 1991;
export const MARRIED_YEAR = 2022;

export const LINKS = {
  helvety: "https://helvety.com",
  linkedin: "https://www.linkedin.com/in/caspar-camille-rubin",
  github: "https://github.com/CasparRubin",
} as const;

/** Newest first. No end means the job is current. */
export const EMPLOYERS: readonly {
  name: string;
  jobs: readonly { title: string; from: string; to?: string }[];
}[] = [
  {
    name: EMPLOYER,
    jobs: [{ title: "Software & Automation Engineer", from: "2026-08" }],
  },
  {
    name: "ETH Zürich",
    jobs: [
      {
        title: "Software & Automation Engineer",
        from: "2024-06",
        to: "2026-07",
      },
    ],
  },
  {
    name: "University Hospital Basel",
    jobs: [
      { title: "System Engineer M365", from: "2023-10", to: "2024-06" },
      { title: "System Engineer SharePoint", from: "2020-11", to: "2023-10" },
    ],
  },
  {
    name: "Kilchenmann AG",
    jobs: [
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

/**
 * In display order. The id is the number in the file name. The tone is taken
 * from the photo and colours the page, so it has to stay readable under black.
 */
export const PHOTOS = [
  {
    id: 4,
    tone: "#96c5ec",
    alt: "Caspar Camille Rubin looking up under snowy branches",
  },
  {
    id: 10,
    tone: "#ff9d52",
    alt: "Caspar and his daughter watching an orange sunset on the beach",
  },
  { id: 1, tone: "#ecc94b", alt: "Caspar hiking below a snowy mountain" },
  {
    id: 11,
    tone: "#efb07c",
    alt: "Caspar resting on a couch with his dog beside him",
  },
  {
    id: 9,
    tone: "#b4c9f0",
    alt: "Caspar walking hand in hand with his daughter on a promenade",
  },
  { id: 3, tone: "#ffbd3d", alt: "Caspar at a desk with two monitors" },
  {
    id: 14,
    tone: "#74b8f7",
    alt: "Caspar walking on a snowy mountain path with his daughter",
  },
  { id: 5, tone: "#b2c86c", alt: "Caspar walking a dog along a canal" },
  {
    id: 13,
    tone: "#f7a3a6",
    alt: "Caspar on a park bench wearing a Helvety bag while holding his daughter",
  },
  {
    id: 6,
    tone: "#bfa3ea",
    alt: "Caspar on a beach under a purple evening sky",
  },
  { id: 8, tone: "#ff9a86", alt: "Caspar and a small child on a wooden sled" },
  {
    id: 12,
    tone: "#dbd64a",
    alt: "Caspar standing in a sunny garden under a lawn sprinkler",
  },
  { id: 2, tone: "#f58d80", alt: "Caspar lying down with a dog on one arm" },
  {
    id: 7,
    tone: "#a0cd80",
    alt: "Caspar holding a small child's hand beside a cow",
  },
] as const;

const PROFILE_IMAGE = `${SITE_URL}/caspar/casparCamilleRubin_1200x1600px_8.webp`;
const PERSON_ID = `${SITE_URL}/#person`;

const SAME_AS = [
  LINKS.github,
  "https://github.com/orgs/Helvety-by-Rubin/repositories",
  LINKS.linkedin,
  LINKS.helvety,
] as const;

const KNOWS_ABOUT = [
  "Azure",
  "Next.js",
  "PostgreSQL",
  "Dataverse",
  "SharePoint",
  "Power Automate",
  "Power Apps",
  "Dynamics 365",
  "AI Foundry",
] as const;

export const DESCRIPTION = `Software architect & process automation engineer at ${EMPLOYER} building workflows with Azure, Microsoft Power Platform and PostgreSQL.`;

export function getKeywords(): string[] {
  return [
    ...new Set([
      SITE_NAME,
      JOB_TITLE,
      "Software Architecture",
      "Workflow Automation",
      EMPLOYER,
      "Microsoft",
      "Power Platform",
      "Process Automation",
      ...KNOWS_ABOUT,
    ]),
  ];
}

export function buildJsonLdGraph() {
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE_NAME,
    givenName: NAME.first,
    additionalName: NAME.middle,
    familyName: NAME.last,
    alternateName: [...NICKNAMES.first, ...NICKNAMES.middle],
    jobTitle: JOB_TITLE,
    description: DESCRIPTION,
    worksFor: { "@type": "Organization", name: EMPLOYER },
    email: `mailto:${EMAIL}`,
    url: SITE_URL,
    image: PROFILE_IMAGE,
    sameAs: [...SAME_AS],
    knowsAbout: [...KNOWS_ABOUT],
    owns: {
      "@type": "Organization",
      name: "Helvety",
      url: LINKS.helvety,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: HOME_CITY,
      addressCountry: "CH",
    },
  };

  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: `${SITE_NAME}, ${JOB_TITLE}`,
        dateModified: SITE_LAST_MODIFIED,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": PERSON_ID },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        description: DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
    ],
  };
}
