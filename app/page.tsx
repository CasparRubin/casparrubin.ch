import Image from "next/image";
import { ArrowUpRightIcon, CodeXmlIcon, MailIcon } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Timeline } from "@/components/timeline";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import {
  EMAIL,
  EMPLOYERS,
  INTRO,
  JOB_TITLE,
  LINKS,
  PROJECTS,
  SITE_NAME,
} from "@/lib/site";
import logo from "@/public/helvety.svg";
import portrait from "@/public/portrait.webp";

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
      <header>
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <div className="flex flex-col gap-6 pt-6 pb-16 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-10 sm:pt-12 sm:pb-20">
          <Image
            src={portrait}
            alt="Caspar Camille Rubin looking up under snowy branches"
            sizes="(min-width: 40rem) 10rem, 6rem"
            preload
            className="size-24 shrink-0 rounded-full object-cover object-[50%_70%] sm:size-40"
          />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {SITE_NAME}
            </h1>
            <p className="mt-2 text-lg text-balance">{JOB_TITLE}</p>
            <p className="mt-3 max-w-[52ch] text-pretty text-muted-foreground">
              {INTRO}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <ButtonLink href={`mailto:${EMAIL}`}>
                {" "}
                <MailIcon data-icon="inline-start" />
                {EMAIL}
              </ButtonLink>
              <ButtonLink href={LINKS.linkedin} variant="outline">
                {" "}
                LinkedIn
              </ButtonLink>
              <ButtonLink href={LINKS.github} variant="outline">
                {" "}
                GitHub
              </ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <main>
        <Separator />
        <section aria-labelledby="experience" className="py-16 sm:py-20">
          <h2
            id="experience"
            className="mb-10 text-2xl font-semibold tracking-tight"
          >
            Work experience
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
          <p className="mt-6 max-w-[56ch] text-pretty">
            Helvety is my private startup, built in my free time: local-first
            software, engineered in Switzerland. No accounts, no uploads, no
            analytics. Every tool is free and licensed under AGPL-3.0.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href={LINKS.helvety}>
              {" "}
              helvety.com
              <ArrowUpRightIcon data-icon="inline-end" />
            </ButtonLink>
            <ButtonLink href={LINKS.helvetyGithub} variant="outline">
              {" "}
              Helvety on GitHub
            </ButtonLink>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {PROJECTS.map(({ name, text, slug, source }) => (
              <Item
                key={slug}
                variant="outline"
                render={<li />}
                className="flex-nowrap items-start p-4"
              >
                <ItemContent>
                  <ItemTitle className="line-clamp-none text-base">
                    <h3>
                      <a
                        href={`${LINKS.helvety}/solutions/${slug}`}
                        className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {name}
                      </a>
                    </h3>
                  </ItemTitle>
                  <ItemDescription className="line-clamp-none text-pretty">
                    {text}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ButtonLink
                    href={source}
                    aria-label={`${name} source code`}
                    variant="ghost"
                    size="sm"
                    className="-mr-2"
                  >
                    {" "}
                    <CodeXmlIcon data-icon="inline-start" />
                    Source
                  </ButtonLink>
                </ItemActions>
              </Item>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
