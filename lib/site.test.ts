import { describe, expect, test } from "bun:test";

import {
  BRAND_COLOR,
  buildJsonLdGraph,
  EMPLOYER,
  getEmployerDescription,
  getKeywords,
  getManifestDescription,
  getOgEmployerLine,
  JOB_TITLE,
  STACK,
} from "./site";

describe("site copy", () => {
  test("keeps public copy aligned with the job title and employer", () => {
    expect(getEmployerDescription()).toBe(
      `Software architect & process automation engineer at ${EMPLOYER} building workflows with Azure, Microsoft Power Platform and PostgreSQL.`
    );
    expect(getManifestDescription()).toBe(
      `Software architect & process automation engineer at ${EMPLOYER}, using Azure, Microsoft Power Platform and PostgreSQL.`
    );
    expect(getOgEmployerLine()).toBe(EMPLOYER);
    expect(getKeywords()).toContain(JOB_TITLE);
    expect(getKeywords()).toContain(EMPLOYER);
    expect(getKeywords()).toContain("AI Foundry");
    expect(new Set(getKeywords()).size).toBe(getKeywords().length);
    expect(getKeywords()).not.toContain("Software Engineer");
    expect(BRAND_COLOR).toBe("#0f766e");
  });

  test("exposes the public job title and stack", () => {
    expect(JOB_TITLE).toBe("Software Architect & Process Automation Engineer");
    expect(EMPLOYER).toBe("University of Zürich");
    expect(STACK.at(-1)).toEqual({
      category: "CRM & ERP",
      service: "Dynamics 365",
      icon: "/stack/dynamics365_64px.png",
    });
    expect(STACK.some((entry) => entry.service === "Power Automate")).toBe(
      true
    );
    expect(STACK.find((entry) => entry.category === "Database")).toEqual({
      category: "Database",
      service: "PostgreSQL",
      icon: "/stack/postgresql_64px.png",
    });
    expect(STACK.some((entry) => entry.service === "Dataverse")).toBe(true);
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
