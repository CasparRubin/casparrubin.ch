import type { ReactNode } from "react";

import { CopyEmailButton } from "@/components/copy-email-button";
import { DrawOnScroll } from "@/components/draw-on-scroll";
import { Fact } from "@/components/fact";
import { Helvety } from "@/components/helvety";
import { LiveAge } from "@/components/live-age";
import { NameDrawing } from "@/components/name-drawing";
import { Photos } from "@/components/photos";
import { Signal } from "@/components/signal";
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

/** One of the three parts of the page, all with the same column for the title. */
function Section({
  id,
  title,
  fill,
  children,
}: {
  id: string;
  title: string;
  /** Pattern below the title. */
  fill: "fill-bricks" | "fill-hatch" | "fill-dots";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-draw
      className="rule-t pen-double grid [--over-end:100vw] [--over-start:100vw] md:grid-cols-[calc(5*var(--cell))_minmax(0,1fr)] lg:grid-cols-[calc(4*var(--cell))_minmax(0,1fr)] wide:grid-cols-[calc(3*var(--cell))_minmax(0,1fr)]"
    >
      <div className={`px-(--cell) pt-5 md:rule-r md:pr-0 md:pb-5 ${fill}`}>
        <h2 id={`${id}-title`} className="text-base leading-6 font-medium">
          {title}
        </h2>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="overflow-x-clip md:bg-foreground/3 md:py-10">
      <DrawOnScroll />
      <div className="relative md:rule-t md:rule-l pen-double md:sheet bg-background text-sm leading-6 [--over-end:2.5rem] [--over-start:2.5rem]">
        <Signal />
        <span
          aria-hidden="true"
          className="ruler absolute inset-x-0 -top-3 h-3 mask-r-from-0% max-md:hidden"
        />
        <div className="md:rule-b md:rule-r pen-double [--over-end:2.5rem] [--over-start:2.5rem]">
          <header className="flex justify-between">
            <div className="min-w-0 flex-1 py-5 pl-(--cell)">
              <NameDrawing />
              {/* 20/48 of the name's size, so both end at the same letter edge. */}
              <p className="relative mt-3 pr-5 text-lg leading-7 font-medium text-balance md:text-[calc(var(--cell)/0.6*20/48)] md:leading-9 lg:leading-11">
                {JOB_TITLE}
              </p>
            </div>
            <ThemeToggle />
          </header>

          <main>
            <Section id="private" title="Home & family" fill="fill-bricks">
              <div className="grid h-full md:grid-cols-[minmax(0,1fr)_calc(9*var(--cell))] lg:grid-cols-[minmax(0,1fr)_calc(7*var(--cell))] wide:grid-cols-[minmax(0,1fr)_calc(18*var(--cell))] min-[120rem]:grid-cols-[minmax(0,1fr)_calc(24*var(--cell))]">
                <ul className="grid grid-cols-[calc(7*var(--cell))_minmax(0,1fr)] content-between gap-y-6 px-(--pad) py-5 max-md:pb-7 md:grid-cols-[auto_minmax(0,1fr)] md:gap-x-(--cell) lg:grid-cols-[calc(5*var(--cell))_minmax(0,1fr)] lg:gap-x-0 wide:grid-cols-[auto_minmax(0,1fr)] wide:gap-x-(--pad) min-[120rem]:gap-x-(--cell)">
                  <li className="col-span-full">
                    <Fact lead="Living in" isMain>
                      {HOME_CITY}
                    </Fact>
                  </li>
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
                <Photos className="max-md:rule-t md:rule-l md:[--over-start:0.75rem]" />
              </div>
            </Section>

            <Section id="work" title="Work" fill="fill-hatch">
              <p className="px-(--pad) py-5">
                <Fact lead="Working at the" isMain>
                  {EMPLOYER}
                </Fact>
              </p>
              <WorkTimeline />
            </Section>

            <Section id="free-time" title="Free time" fill="fill-dots">
              <Helvety />
            </Section>
          </main>

          <footer
            data-draw
            className="rule-t pen-double flex flex-wrap items-center gap-x-8 gap-y-1 px-(--cell) py-4 text-xs leading-6 text-muted [--over-end:100vw] [--over-start:100vw]"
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
