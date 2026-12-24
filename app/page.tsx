import Image from "next/image";
import { ArrowUpRightIcon, MailIcon } from "lucide-react";

import {
  AppleIcon,
  ChromeIcon,
  GitHubIcon,
  LinkedInIcon,
  LinuxIcon,
  WindowsIcon,
} from "@/components/brand-icons";
import { ButtonLink } from "@/components/button-link";
import { LogoCarousel } from "@/components/logo-carousel";
import { ThemeToggle } from "@/components/theme-toggle";
import { Timeline } from "@/components/timeline";
import { Separator } from "@/components/ui/separator";
import {
  EMAIL,
  EMPLOYERS,
  HELVETY_TEXT,
  JOB_TITLE,
  LINKS,
  SITE_NAME,
} from "@/lib/site";
import { getProjects } from "@/lib/downloads";
import logo from "@/public/helvety.svg";

const PLATFORM_ICONS = {
  windows: WindowsIcon,
  apple: AppleIcon,
  linux: LinuxIcon,
  chrome: ChromeIcon,
};

/** Rebuild daily so the duration of the current job stays correct. */
export const revalidate = 86400;

export default async function Page() {
  const projects = await getProjects();

  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
      <header>
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <div className="pt-6 sm:pt-12">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {SITE_NAME}
          </h1>
          <p className="mt-2 text-lg text-balance">{JOB_TITLE}</p>
        </div>
      </header>

      <main>
        <section aria-labelledby="experience" className="py-16 sm:py-20">
          <h2 id="experience" className="text-2xl font-semibold tracking-tight">
            Where I’ve worked
          </h2>
          <div className="pt-8 pb-14">
            <LogoCarousel />
          </div>
          <Timeline employers={EMPLOYERS} />
        </section>

        <Separator />
        <section aria-labelledby="helvety" className="py-16 sm:py-20">
          {/* Only for screen readers and search engines. */}
          <h2 id="helvety" className="sr-only">
            Open source
          </h2>
          <a
            href={LINKS.helvety}
            className="block w-fit rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image src={logo} alt="Helvety" className="w-48 rounded-lg" />
          </a>
          <p className="mt-6 max-w-[56ch] text-pretty">{HELVETY_TEXT}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href={LINKS.helvety}>
              helvety.com
              <ArrowUpRightIcon data-icon="inline-end" />
            </ButtonLink>
            <ButtonLink href={LINKS.helvetyGithub} variant="outline">
              <GitHubIcon data-icon="inline-start" />
              Helvety on GitHub
            </ButtonLink>
          </div>
          <ul className="mt-12 divide-y border-t">
            {projects.map(({ name, type, text, slug, get, source }) => (
              <li key={slug} className="py-6 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <h3 className="text-lg font-semibold tracking-tight">
                    <a
                      href={`${LINKS.helvety}/solutions/${slug}`}
                      className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {name}
                    </a>
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    {type}
                  </p>
                </div>
                <p className="mt-1 max-w-[60ch] text-sm text-pretty text-muted-foreground">
                  {text}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {get.map(({ label, href, icon, fileType }) => {
                    const Icon = icon ? PLATFORM_ICONS[icon] : ArrowUpRightIcon;
                    return (
                      <ButtonLink
                        key={label}
                        href={href}
                        aria-label={
                          fileType ? `Download for ${label}` : undefined
                        }
                        variant="outline"
                        size="default"
                      >
                        <Icon data-icon="inline-start" />
                        {label}
                      </ButtonLink>
                    );
                  })}
                  <ButtonLink
                    href={source}
                    aria-label={`${name} source code`}
                    variant="ghost"
                    size="default"
                    className="text-muted-foreground"
                  >
                    <GitHubIcon data-icon="inline-start" />
                    Source
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        <Separator />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-8 pb-4">
          <p className="text-sm text-muted-foreground">{SITE_NAME}</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`mailto:${EMAIL}`} variant="outline">
              <MailIcon data-icon="inline-start" />
              {EMAIL}
            </ButtonLink>
            <ButtonLink
              href={LINKS.github}
              aria-label="GitHub"
              variant="outline"
              size="icon-lg"
            >
              <GitHubIcon />
            </ButtonLink>
            <ButtonLink
              href={LINKS.linkedin}
              aria-label="LinkedIn"
              variant="outline"
              size="icon-lg"
            >
              <LinkedInIcon />
            </ButtonLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
