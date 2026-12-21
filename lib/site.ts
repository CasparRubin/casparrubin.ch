export const SITE_URL = "https://casparrubin.ch";
export const SITE_NAME = "Caspar Camille Rubin";
export const JOB_ROLES = [
  "Software Architect",
  "Process Automation Engineer",
] as const;
export const JOB_TITLE = JOB_ROLES.join(" & ");
export const EMPLOYER = "University of Zürich";
export const EMAIL = "caspar@helvety.com";
export const BRAND_COLOR = "#0f766e";
/** ISO date updated when public site content changes. Overridable via env. */
export const SITE_LAST_MODIFIED = "2026-12-21";
const LOCATION = "Basel, Switzerland";

export const BIRTH = { year: 1991, month: 6, day: 18 } as const;
export const MARRIED_YEAR = 2022;
export const DAUGHTER_BIRTH = { year: 2022, month: 12, day: 1 } as const;
export const DOG_BIRTH = { year: 2020, month: 12, day: 1 } as const;

/** What I do, in plain language; tool names are supporting detail only. */
export const SERVICES = [
  {
    id: "automate",
    title: "Automate routine work",
    description:
      "Approvals, forms and handovers that run by themselves instead of by email.",
    tools: ["Power Automate", "Azure"],
  },
  {
    id: "build",
    title: "Build apps and websites",
    description: "Simple tools made to fit the way a team already works.",
    tools: ["Power Apps", "Next.js"],
  },
  {
    id: "connect",
    title: "Bring information together",
    description:
      "Data and documents in one reliable place, not scattered across files.",
    tools: ["PostgreSQL", "Dataverse", "SharePoint", "Dynamics 365"],
  },
] as const;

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

export function getOgEmployerLine(): string {
  return EMPLOYER;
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
    jobTitle: JOB_TITLE,
    description,
    worksFor: { "@type": "Organization", name: EMPLOYER },
    url: SITE_URL,
    image: PROFILE_IMAGE,
    sameAs: [...SAME_AS],
    knowsAbout: [...KNOWS_ABOUT],
    address: {
      "@type": "PostalAddress",
      addressLocality: LOCATION.split(",")[0]?.trim() ?? "Basel",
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
