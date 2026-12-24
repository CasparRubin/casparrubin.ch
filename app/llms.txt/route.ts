import {
  DESCRIPTION,
  EMAIL,
  EMPLOYERS,
  HELVETY_TEXT,
  LINKS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const dynamic = "force-static";

/** Plain-text version of the page for AI crawlers, see llmstxt.org. */
export function GET() {
  const jobs = EMPLOYERS.flatMap(({ name, unit, roles }) =>
    roles.map(
      ({ title, from, to }) =>
        `- ${name} (${unit.join(" / ")}): ${title} (${from} to ${to ?? "today"})`
    )
  );

  return new Response(
    [
      `# ${SITE_NAME}`,
      `> ${DESCRIPTION}`,
      `## Where I’ve worked\n\n${jobs.join("\n")}`,
      `## Open source\n\n${HELVETY_TEXT}`,
      [
        "## Links\n",
        `- [Website](${SITE_URL})`,
        `- [GitHub](${LINKS.github})`,
        `- [LinkedIn](${LINKS.linkedin})`,
        `- [Helvety](${LINKS.helvety})`,
        `- [Helvety on GitHub](${LINKS.helvetyGithub})`,
        `- [Email](mailto:${EMAIL})`,
      ].join("\n"),
    ].join("\n\n") + "\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } }
  );
}
