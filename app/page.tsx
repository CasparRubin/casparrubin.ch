import type { ReactNode } from "react";

import { CopyEmailButton } from "@/components/copy-email-button";
import { DrawOnScroll } from "@/components/draw-on-scroll";
import { Fact } from "@/components/fact";
import { Helvety } from "@/components/helvety";
import { LiveAge } from "@/components/live-age";
import { NameDrawing } from "@/components/name-drawing";
import { Photos } from "@/components/photos";
import { Signal } from "@/components/signal";
import {
  SectionHeader,
  SketchCorners,
  SketchDefs,
  SketchUnderline,
} from "@/components/sketch";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkTimeline } from "@/components/work-timeline";
import {
  BIRTH,
  DAUGHTER_BIRTH,
  DOG_BIRTH,
  EMPLOYER,
  HOME_CITY,
  JOB_TITLE,
  MARRIED_YEAR,
  SITE_LAST_MODIFIED,
} from "@/lib/site";

const LINKEDIN = "linkedin.com/in/caspar-camille-rubin";

const COMMIT = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

const LINK_CLASS =
  "underline decoration-muted/50 underline-offset-4 hover:decoration-foreground";

/** One of the three stacked sections on the sheet. */
function Section({
  id,
  index,
  title,
  pattern,
  children,
}: {
  id: string;
  index: string;
  title: string;
  pattern: "contours" | "hatch" | "dots";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-draw
      className="rule-t pen-double flex min-w-0 flex-col [--over-end:100vw] [--over-start:100vw]"
    >
      <SectionHeader id={id} index={index} title={title} pattern={pattern} />
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="min-h-svh overflow-x-clip md:desk-grid md:py-8 xl:py-10">
      <SketchDefs />
      <DrawOnScroll />
      <div className="relative md:rule-t md:rule-l pen-double md:sheet paper-grain bg-background text-sm leading-6 shadow-[0_1px_0_var(--line-fine),0_20px_50px_-28px_rgba(0,0,0,0.18)] [--over-end:2rem] [--over-start:2rem]">
        {/* Tactile paper grain overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 size-full opacity-[0.032] dark:opacity-[0.045]"
        >
          <rect width="100%" height="100%" filter="url(#paper-grain)" />
        </svg>

        <SketchCorners className="max-md:hidden" />
        <Signal />
        <span
          aria-hidden="true"
          className="ruler absolute inset-x-0 -top-3 h-3 mask-r-from-0% max-md:hidden"
        />

        <div className="relative z-1 md:rule-b md:rule-r pen-double [--over-end:2rem] [--over-start:2rem]">
          <header className="flex justify-between">
            <div className="min-w-0 flex-1 py-6 pr-4 pl-(--cell)">
              <NameDrawing />
              <p className="relative mt-3 pr-4 text-lg leading-7 font-medium text-balance text-foreground/90 md:text-xl md:leading-8 lg:text-2xl lg:leading-9">
                {JOB_TITLE}
              </p>
            </div>
            <ThemeToggle />
          </header>

          <main className="flex flex-col">
            <Section
              id="private"
              index="01"
              title="Home & family"
              pattern="contours"
            >
              <div className="grid md:grid-cols-[minmax(16rem,0.9fr)_minmax(0,1.1fr)] lg:grid-cols-[minmax(17rem,0.68fr)_minmax(0,1.32fr)] wide:grid-cols-[minmax(18rem,0.52fr)_minmax(0,1.48fr)]">
                <div className="flex flex-col justify-start gap-6 px-5 py-6 lg:px-7">
                  <div>
                    <Fact lead="Living in" isMain>
                      <SketchUnderline accent>{HOME_CITY}</SketchUnderline>
                    </Fact>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <li>
                      <Fact lead="Born in">
                        {BIRTH.year}
                        <LiveAge {...BIRTH} />
                      </Fact>
                    </li>
                    <li>
                      <Fact lead="Married in">{MARRIED_YEAR}</Fact>
                    </li>
                    <li>
                      <Fact lead="One">
                        daughter
                        <LiveAge {...DAUGHTER_BIRTH} />
                      </Fact>
                    </li>
                    <li>
                      <Fact lead="One">
                        dog
                        <LiveAge {...DOG_BIRTH} />
                      </Fact>
                    </li>
                  </ul>
                </div>
                <Photos className="max-md:rule-t md:rule-l [--over-start:0.75rem]" />
              </div>
            </Section>

            <Section id="work" index="02" title="Work" pattern="hatch">
              <div className="px-5 pt-6 pb-3 lg:px-7">
                <Fact lead="Working at the" isMain>
                  <SketchUnderline accent>{EMPLOYER}</SketchUnderline>
                </Fact>
              </div>
              <WorkTimeline />
            </Section>

            <Section id="free-time" index="03" title="Free time" pattern="dots">
              <Helvety />
            </Section>
          </main>

          <footer
            data-draw
            className="rule-t pen-double flex flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4 text-xs leading-6 text-muted [--over-end:100vw] [--over-start:100vw] lg:px-7"
          >
            <address className="flex flex-wrap gap-x-8 text-sm text-foreground not-italic max-lg:w-full lg:mr-auto">
              <CopyEmailButton />
              <a
                href={`https://www.${LINKEDIN}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`py-1 ${LINK_CLASS}`}
              >
                {LINKEDIN}
              </a>
            </address>
            <span>Updated {SITE_LAST_MODIFIED}</span>
            {COMMIT && <span>Commit {COMMIT}</span>}
            <a href="/llms.txt" className={LINK_CLASS}>
              llms.txt
            </a>
            <a href="/sitemap.xml" className={LINK_CLASS}>
              sitemap.xml
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
