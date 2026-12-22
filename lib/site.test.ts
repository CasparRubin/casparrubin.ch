import { describe, expect, test } from "bun:test";

import {
  BRAND_COLOR,
  buildJsonLdGraph,
  EMPLOYER,
  EMPLOYERS,
  getEmployerDescription,
  getKeywords,
  getManifestDescription,
  JOB_TITLE,
} from "./site";

describe("site copy", () => {
  test("keeps public copy aligned with the job title and employer", () => {
    expect(getEmployerDescription()).toBe(
      `Software architect & process automation engineer at ${EMPLOYER} building workflows with Azure, Microsoft Power Platform and PostgreSQL.`
    );
    expect(getManifestDescription()).toBe(
      `Software architect & process automation engineer at ${EMPLOYER}, using Azure, Microsoft Power Platform and PostgreSQL.`
    );
    expect(getKeywords()).toContain(JOB_TITLE);
    expect(getKeywords()).toContain(EMPLOYER);
    expect(getKeywords()).toContain("AI Foundry");
    expect(new Set(getKeywords()).size).toBe(getKeywords().length);
    expect(getKeywords()).not.toContain("Software Engineer");
    expect(BRAND_COLOR).toBe("#ff5226");
  });

  test("exposes the public job title", () => {
    expect(JOB_TITLE).toBe("Software Architect & Process Automation Engineer");
    expect(EMPLOYER).toBe("University of Zürich");
  });

  test("lists jobs oldest first, ending with the current employer", () => {
    const jobs = EMPLOYERS.flatMap((employer) => employer.jobs);
    const starts = jobs.map(({ from: [year, month] }) => year * 12 + month);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(jobs.filter(({ to }) => !to)).toEqual([jobs[jobs.length - 1]]);
    expect(EMPLOYERS[EMPLOYERS.length - 1].name).toBe(EMPLOYER);
  });

  test("builds JSON-LD with the employer", () => {
    const graph = buildJsonLdGraph();
    const person = graph["@graph"][0] as {
      "@id": string;
      jobTitle: string;
      worksFor: { name: string };
      description: string;
    };
    const profilePage = graph["@graph"][1] as {
      "@type": string;
      mainEntity: { "@id": string };
    };

    expect(person.jobTitle).toBe(JOB_TITLE);
    expect(person.worksFor.name).toBe(EMPLOYER);
    expect(person.description).toBe(getEmployerDescription());
    expect(person["@id"]).toBe("https://casparrubin.ch/#person");
    expect(profilePage["@type"]).toBe("ProfilePage");
    expect(profilePage.mainEntity["@id"]).toBe(person["@id"]);
  });
});
