import type { ReactNode } from "react";

import { CopyEmailButton } from "@/components/copy-email-button";
import { DrawOnScroll } from "@/components/draw-on-scroll";
import { Helvety } from "@/components/helvety";
import { LiveAge } from "@/components/live-age";
import { NameDrawing } from "@/components/name-drawing";
import { Photos } from "@/components/photos";
import { Signal } from "@/components/signal";
import { Tag } from "@/components/tag";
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

function Section({
  title,
  tag,
  className,
  children,
}: {
  title: string;
  tag?: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      data-draw
      className={`rule-t grid md:grid-cols-[calc(5*var(--cell))_minmax(0,1fr)] lg:grid-cols-[calc(4*var(--cell))_minmax(0,1fr)] wide:grid-cols-[calc(3*var(--cell))_minmax(0,1fr)] ${className}`}
    >
      <div className="px-(--cell) md:pr-0 pt-4 text-muted md:rule-r md:hatch-below [--over-end:0.75rem] md:py-4 flex items-center justify-between md:block">
        <h2>{title}</h2>
        {tag && (
          <p className="md:mt-2">
            <Tag>{tag}</Tag>
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

/** Reads as one sentence, with the part that matters in large below the rest. */
function Fact({
  lead,
  note,
  isMain = false,
  className = "",
  children,
}: {
  lead: string;
  note?: ReactNode;
  isMain?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li className={className}>
      <span className="block text-muted min-[120rem]:text-base">{lead} </span>
      <span
        data-slot="fact"
        className={`block leading-8 ${isMain ? "text-xl font-medium wide:text-2xl min-[120rem]:text-[1.75rem] min-[120rem]:leading-10" : "text-lg wide:text-xl min-[120rem]:text-[1.375rem]"}`}
      >
        {children}
      </span>
      {note && (
        <span className="block text-pretty text-muted min-[120rem]:text-base">
          {" "}
          {note}
        </span>
      )}
    </li>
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

          <main className="wide:grid wide:grid-cols-[minmax(0,1fr)_calc(7*var(--cell))]">
            <div className="wide:grid wide:grid-cols-1 wide:grid-rows-[auto_auto_1fr]">
              <div
                data-slot="intro"
                className="rule-t pen-double grid [--over-end:100vw] [--over-start:100vw] md:grid-cols-[minmax(0,1fr)_calc(9*var(--cell))] lg:grid-cols-[minmax(0,1fr)_calc(7*var(--cell))] wide:grid-cols-[minmax(0,1fr)_calc(6*var(--cell))]"
              >
                <section aria-label="About me">
                  <ul className="grid h-full grid-cols-[calc(7*var(--cell))_minmax(0,1fr)] content-evenly gap-y-6 py-7 pl-(--cell) lg:grid-cols-[repeat(4,calc(3.5*var(--cell)))]">
                    <Fact lead="Working at the" isMain className="col-span-2">
                      {EMPLOYER}
                    </Fact>
                    <Fact lead="Living in" isMain className="col-span-2">
                      {HOME_CITY}
                    </Fact>
                    <Fact
                      lead="Building"
                      isMain
                      className="col-span-full pr-(--pad)"
                      note={
                        <>
                          in my free time, open source and{" "}
                          <span className="whitespace-nowrap">local-first</span>{" "}
                          software
                        </>
                      }
                    >
                      Helvety
                    </Fact>
                    <Fact lead="Born in">
                      {BIRTH.year}
                      <LiveAge {...BIRTH} />
                    </Fact>
                    <Fact lead="Married in">{MARRIED_YEAR}</Fact>
                    <Fact lead="One">
                      daughter
                      <LiveAge {...DAUGHTER_BIRTH} />
                    </Fact>
                    <Fact lead="One">
                      dog
                      <LiveAge {...DOG_BIRTH} />
                    </Fact>
                  </ul>
                </section>
                <Photos className="max-md:rule-t md:rule-l md:[--over-start:0.75rem]" />
              </div>

              <Section
                title="Experience"
                tag="Employment"
                className="pen-double [--over-end:100vw] [--over-start:100vw] wide:[--over-end:0.75rem]"
              >
                <WorkTimeline />
              </Section>

              <Section title="Contact" className="[--over-start:1.5rem]">
                <div className="grid content-start items-start justify-items-start px-(--pad) py-3 lg:grid-cols-[calc(8*var(--cell)-var(--pad))_auto]">
                  <CopyEmailButton />
                  <a
                    href={`https://www.${LINKEDIN}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`py-1 ${LINK_CLASS}`}
                  >
                    {LINKEDIN}
                  </a>
                </div>
              </Section>
            </div>
            <Helvety />
          </main>

          <footer
            data-draw
            className="rule-t flex flex-wrap gap-x-8 gap-y-1 [--over-end:0.75rem] [--over-start:0.75rem] px-(--cell) py-4 text-xs leading-6 text-muted"
          >
            <span>Updated {SITE_LAST_MODIFIED}</span>
            {COMMIT && <span>Commit {COMMIT}</span>}
            <a href="/llms.txt" className={`md:ml-auto ${LINK_CLASS}`}>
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
