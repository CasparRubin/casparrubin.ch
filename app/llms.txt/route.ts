import {
  BEFORE_WORK,
  DESCRIPTION,
  EMAIL,
  EMPLOYERS,
  HELVETY_TEXT,
  LINKS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import { getProjects } from "@/lib/downloads";

export const dynamic = "force-static";

/** Plain-text version of the page for AI crawlers, see llmstxt.org. */
export async function GET() {
  const jobs = EMPLOYERS.flatMap(({ name, unit, roles }) =>
    roles.map(
      ({ title, from, to }) =>
        `- ${name} (${unit.join(" / ")}): ${title} (${from} to ${to ?? "today"})`
    )
  );
  const projects = (await getProjects()).map(
    ({ name, text, slug, get, source }) =>
      `- [${name}](${LINKS.helvety}/solutions/${slug}): ${text} ${get.map(({ label, href }) => `[${label}](${href})`).join(", ")}, [Source](${source})`
  );

  return new Response(
    [
      `# ${SITE_NAME}`,
      `> ${DESCRIPTION}`,
      `## Where I’ve worked\n\n${jobs.join("\n")}\n- During studies: ${BEFORE_WORK.employers.join(", ")}`,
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
