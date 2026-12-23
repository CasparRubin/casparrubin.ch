import {
  DESCRIPTION,
  EMAIL,
  EMPLOYERS,
  HELVETY_TEXT,
  LINKS,
  PROJECTS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const dynamic = "force-static";

/** Plain-text version of the page for AI crawlers, see llmstxt.org. */
export function GET() {
  const jobs = EMPLOYERS.flatMap(({ name, roles }) =>
    roles.map(
      ({ title, from, to }) =>
        `- ${name}: ${title} (${from} to ${to ?? "today"})`
    )
  );
  const projects = PROJECTS.map(
    ({ name, text, slug, source }) =>
      `- [${name}](${LINKS.helvety}/solutions/${slug}): ${text} [Source](${source})`
  );

  return new Response(
    [
      `# ${SITE_NAME}`,
      `> ${DESCRIPTION}`,
      `## Work experience\n\n${jobs.join("\n")}`,
      `## Open source\n\n${HELVETY_TEXT}\n\n${projects.join("\n")}`,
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
