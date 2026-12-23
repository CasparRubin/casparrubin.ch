import { PROJECTS, SCREEN_TOOLS_RELEASE, type Project } from "@/lib/site";

type Release = { assets: { name: string; browser_download_url: string }[] };

/** Files of the newest Screen Tools release, or none if GitHub is unavailable. */
async function getReleaseAssets(): Promise<Release["assets"]> {
  try {
    const response = await fetch(SCREEN_TOOLS_RELEASE.api, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return [];
    return ((await response.json()) as Release).assets;
  } catch {
    return [];
  }
}

/**
 * The projects with direct links to the newest installers. File names contain
 * the version, so they are looked up. A link without a matching file keeps
 * pointing to the release page.
 */
export async function getProjects(): Promise<Project[]> {
  const assets = await getReleaseAssets();

  return PROJECTS.map((project) => ({
    ...project,
    get: project.get.map((link) => {
      const { fileType } = link;
      const asset =
        fileType && assets.find(({ name }) => name.endsWith(fileType));
      return asset ? { ...link, href: asset.browser_download_url } : link;
    }),
  }));
}
