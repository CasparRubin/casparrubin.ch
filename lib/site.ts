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
/** Keep in sync with the variables in app/globals.css. */
export const COLORS = {
  ink: "#0e1316",
  paper: "#ffffff",
} as const;
/** ISO date updated when public site content changes. Overridable via env. */
export const SITE_LAST_MODIFIED = "2026-12-22";
export const HOME_CITY = "Basel";

export const BIRTH = { year: 1991, month: 6, day: 18 } as const;
export const MARRIED_YEAR = 2022;
export const DAUGHTER_BIRTH = { year: 2022, month: 12, day: 1 } as const;
export const DOG_BIRTH = { year: 2020, month: 12, day: 1 } as const;

type Month = readonly [year: number, month: number];

export interface Employer {
  name: string;
  /** Oldest first. Months are inclusive, and no end means the job is current. */
  jobs: readonly { title: string; from: Month; to?: Month }[];
}

/** ISO 8601, for example 2015-10. */
export function formatMonth([year, month]: Month): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Both months count, for example 2y 2m. */
export function formatDuration(from: Month, to: Month): string {
  const months = (to[0] - from[0]) * 12 + to[1] - from[1] + 1;
  const parts = [
    [Math.floor(months / 12), "y"],
    [months % 12, "m"],
  ] as const;
  return parts
    .filter(([value]) => value > 0)
    .map(([value, unit]) => `${value}${unit}`)
    .join(" ");
}

/** Oldest first. */
export const EMPLOYERS: readonly Employer[] = [
  {
    name: "Kilchenmann AG",
    jobs: [
      {
        title: "VIP Tech Support & Jr. IT Project Manager",
        from: [2015, 10],
        to: [2016, 12],
      },
      {
        title: "IT Project Manager & Frontend Developer",
        from: [2017, 1],
        to: [2020, 10],
      },
    ],
  },
  {
    name: "University Hospital Basel",
    jobs: [
      { title: "System Engineer SharePoint", from: [2020, 11], to: [2023, 10] },
      { title: "System Engineer M365", from: [2023, 10], to: [2024, 6] },
    ],
  },
  {
    name: "ETH Zürich",
    jobs: [
      {
        title: "Software & Automation Engineer",
        from: [2024, 6],
        to: [2026, 7],
      },
    ],
  },
  {
    name: EMPLOYER,
    jobs: [{ title: "Software & Automation Engineer", from: [2026, 8] }],
  },
];

const PROFILE_IMAGE = `${SITE_URL}/caspar/casparCamilleRubin_1200x1600px_8.webp`;
const PERSON_ID = `${SITE_URL}/#person`;

const SAME_AS = [
  "https://github.com/CasparRubin",
  "https://github.com/orgs/Helvety-by-Rubin/repositories",
  "https://www.linkedin.com/in/caspar-camille-rubin",
  "https://helvety.com",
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

export function getEmployerDescription(): string {
  return `Software architect & process automation engineer at ${EMPLOYER} building workflows with Azure, Microsoft Power Platform and PostgreSQL.`;
}

export function getManifestDescription(): string {
  return `Software architect & process automation engineer at ${EMPLOYER}, using Azure, Microsoft Power Platform and PostgreSQL.`;
}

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

export function getSiteLastModified(): Date {
  const override = process.env.NEXT_PUBLIC_SITE_LAST_MODIFIED;
  return new Date(override || SITE_LAST_MODIFIED);
}

export function buildJsonLdGraph() {
  const description = getEmployerDescription();

  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE_NAME,
    givenName: NAME.first,
    additionalName: NAME.middle,
    familyName: NAME.last,
    alternateName: [...NICKNAMES.first, ...NICKNAMES.middle],
    jobTitle: JOB_TITLE,
    description,
    worksFor: { "@type": "Organization", name: EMPLOYER },
    url: SITE_URL,
    image: PROFILE_IMAGE,
    sameAs: [...SAME_AS],
    knowsAbout: [...KNOWS_ABOUT],
    address: {
      "@type": "PostalAddress",
      addressLocality: HOME_CITY,
      addressCountry: "CH",
    },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}
