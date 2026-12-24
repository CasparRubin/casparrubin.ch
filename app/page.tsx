import Image from "next/image";

import { ButtonLink } from "@/components/button-link";
import {
  ArrowUpRightIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/icons";
import { LogoCarousel } from "@/components/logo-carousel";
import { Timeline } from "@/components/timeline";
import {
  EMAIL,
  EMPLOYERS,
  HELVETY_TEXT,
  JOB_TITLE,
  LINKS,
  SITE_NAME,
} from "@/lib/site";
import logo from "@/public/helvety.svg";

/** Rebuild daily so the duration of the current job stays correct. */
export const revalidate = 86400;

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
      <header>
        <div className="pt-14 sm:pt-20">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {SITE_NAME}
          </h1>
          <p className="mt-2 text-lg text-balance">{JOB_TITLE}</p>
        </div>
      </header>

      <main>
        <section aria-labelledby="experience" className="py-16 sm:py-20">
          {/* The visible titles are part of the carousel. */}
          <h2 id="experience" className="sr-only">
            Where I’ve worked
          </h2>
          <div className="pb-14">
            <LogoCarousel />
          </div>
          <Timeline employers={EMPLOYERS} />
        </section>

        <section
          aria-labelledby="helvety"
          className="border-t border-border py-16 sm:py-20"
        >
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
            <ButtonLink href={LINKS.helvety} variant="primary">
              helvety.com
              <ArrowUpRightIcon />
            </ButtonLink>
            <ButtonLink href={LINKS.helvetyGithub}>
              <GitHubIcon />
              Helvety on GitHub
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-8 pb-4">
          <p className="text-sm text-muted-foreground">{SITE_NAME}</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`mailto:${EMAIL}`}>
              <MailIcon />
              {EMAIL}
            </ButtonLink>
            <ButtonLink href={LINKS.github} aria-label="GitHub" iconOnly>
              <GitHubIcon />
            </ButtonLink>
            <ButtonLink href={LINKS.linkedin} aria-label="LinkedIn" iconOnly>
              <LinkedInIcon />
            </ButtonLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
