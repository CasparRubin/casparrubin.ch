import Image from "next/image";
import {
  ArrowUpRightIcon,
  CodeXmlIcon,
  DownloadIcon,
  GlobeIcon,
  MailIcon,
} from "lucide-react";

import {
  AppleIcon,
  ChromeIcon,
  EdgeIcon,
  GitHubIcon,
  LinkedInIcon,
  LinuxIcon,
  WindowsIcon,
} from "@/components/brand-icons";
import { ButtonLink } from "@/components/button-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Timeline } from "@/components/timeline";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  edge: EdgeIcon,
  browser: GlobeIcon,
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
          <h2
            id="experience"
            className="mb-10 text-2xl font-semibold tracking-tight"
          >
            Work
          </h2>
          <Timeline employers={EMPLOYERS} />
        </section>

        <Separator />
        <section aria-labelledby="helvety" className="py-16 sm:py-20">
          <h2 id="helvety" className="text-2xl font-semibold tracking-tight">
            Open source
          </h2>
          <a
            href={LINKS.helvety}
            className="mt-8 block w-fit rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
          <ul className="mt-10 grid gap-4">
            {projects.map(
              ({
                name,
                type,
                text,
                features,
                platforms,
                slug,
                get,
                source,
              }) => (
                <li key={slug}>
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <h3>
                          <a
                            href={`${LINKS.helvety}/solutions/${slug}`}
                            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            {name}
                          </a>
                        </h3>
                      </CardTitle>
                      <CardDescription>{text}</CardDescription>
                      <CardAction>
                        <Badge variant="secondary">{type}</Badge>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                      <ul className="grid list-disc gap-x-8 gap-y-1 pl-4 sm:grid-cols-2">
                        {features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-2">
                        {platforms.map(({ name, icon }) => {
                          const Icon = PLATFORM_ICONS[icon];
                          return (
                            <Badge key={name} variant="outline">
                              <Icon data-icon="inline-start" />
                              {name}
                            </Badge>
                          );
                        })}
                      </div>
                    </CardContent>
                    <CardFooter className="flex-wrap gap-2">
                      {get.map(({ label, href, icon, fileType }) => {
                        const Icon = icon && PLATFORM_ICONS[icon];
                        const ActionIcon = fileType
                          ? DownloadIcon
                          : ArrowUpRightIcon;
                        return (
                          <ButtonLink
                            key={label}
                            href={href}
                            aria-label={
                              fileType ? `Download for ${label}` : undefined
                            }
                          >
                            {Icon && <Icon data-icon="inline-start" />}
                            {label}
                            <ActionIcon data-icon="inline-end" />
                          </ButtonLink>
                        );
                      })}
                      <ButtonLink
                        href={source}
                        aria-label={`${name} source code`}
                        variant="outline"
                      >
                        <CodeXmlIcon data-icon="inline-start" />
                        Source
                      </ButtonLink>
                    </CardFooter>
                  </Card>
                </li>
              )
            )}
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
