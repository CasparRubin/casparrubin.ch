"use client";

import { useRef, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";

import { LiveDuration } from "@/components/live-duration";
import {
  BIRTH,
  EMPLOYERS,
  formatDuration,
  formatMonth,
  SITE_LAST_MODIFIED,
} from "@/lib/site";

// The bars share one scale: my age, with one column from birthday to birthday.
// SITE_LAST_MODIFIED stands in for today to keep the page static.
const [NOW_YEAR, NOW_MONTH] = SITE_LAST_MODIFIED.split("-").map(Number);

/** Age at the end of a month, with fractions. Month 0 is the year's start. */
function toAge(year: number, month: number) {
  const birth = BIRTH.year + (BIRTH.month - 1 + BIRTH.day / 30) / 12;
  return year + month / 12 - birth;
}

const FIRST_MONTH = EMPLOYERS[0].jobs[0].from;
// Two extra columns leave room for the studies before the first job.
const FIRST_AGE = Math.floor(toAge(FIRST_MONTH[0], FIRST_MONTH[1] - 1)) - 2;
const AGES = Array.from(
  { length: Math.floor(toAge(NOW_YEAR, NOW_MONTH)) - FIRST_AGE + 1 },
  (_, index) => FIRST_AGE + index
);

function toPercent(age: number) {
  return ((age - FIRST_AGE) / AGES.length) * 100;
}

type Month = readonly [year: number, month: number];

interface Entry {
  title: string;
  period: string;
  start: number;
  end: number;
  /** Where the length counts from, for the job that is still running. */
  since?: Month;
  length?: string;
}

interface Row extends Entry {
  /** Oldest first. */
  jobs: Entry[];
}

function toEntry(title: string, from: Month, to?: Month): Entry {
  return {
    title,
    period: `${formatMonth(from)} to ${to ? formatMonth(to) : "now"}`,
    start: toAge(from[0], from[1] - 1),
    end: to ? toAge(...to) : toAge(NOW_YEAR, NOW_MONTH),
    ...(to ? { length: formatDuration(from, to) } : { since: from }),
  };
}

/** The studies, then one row per company, oldest first. */
const ROWS: Row[] = [
  {
    title: "Studies",
    period: `before ${formatMonth(FIRST_MONTH)}`,
    start: FIRST_AGE,
    end: toAge(FIRST_MONTH[0], FIRST_MONTH[1] - 1),
    jobs: [],
  },
  ...EMPLOYERS.map(({ name, jobs }) => ({
    ...toEntry(name, jobs[0].from, jobs[jobs.length - 1].to),
    jobs: jobs.map(({ title, from, to }) => toEntry(title, from, to)),
  })),
];

const TODAY = toPercent(toAge(NOW_YEAR, NOW_MONTH));

/** The today line travels from the studies to now and draws what it passes. */
const SWEEP_MS = 3200;

function sweep(from: number, to: number) {
  return {
    "--at": `${Math.round((from / TODAY) * SWEEP_MS)}ms`,
    "--for": `${Math.round(((to - from) / TODAY) * SWEEP_MS)}ms`,
  } as CSSProperties;
}

const GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 px-(--pad) md:gap-x-0 md:grid-cols-[calc(5*var(--cell))_minmax(0,1fr)_3.5rem] lg:chart-columns";

function place(from: number, to: number) {
  const start = toPercent(from);
  const end = toPercent(to);
  return { left: `${start}%`, right: `${100 - end}%`, ...sweep(start, end) };
}

function TodayLine({ className }: { className: string }) {
  return (
    <span
      className={`sweep-line pointer-events-none absolute inset-x-0 -inset-y-px z-2 ${className}`}
      style={{ "--today": `${TODAY}%` } as CSSProperties}
    >
      <span
        data-slot="today-line"
        className="sweep-pulse absolute inset-y-0 w-px bg-accent"
        style={{ left: `${TODAY}%` }}
      />
    </span>
  );
}

function getBarClass({ since, length }: Entry) {
  if (since) return "bg-accent";
  if (length)
    return "hatch border border-current bg-background text-foreground";
  return "hatch mask-l-from-0% text-foreground";
}

/** A bar next to its text, or below it with its own scale on small screens. */
function Track({ entry }: { entry: Entry }) {
  return (
    <div
      aria-hidden="true"
      className="relative max-lg:year-grid max-lg:my-3 max-lg:h-4 max-md:col-span-2 md:max-lg:col-span-2 md:max-lg:col-start-2 lg:col-start-3 lg:row-start-1 lg:h-6"
    >
      <TodayLine className="lg:hidden" />
      <span
        className={`sweep-bar absolute top-1/2 h-3 -translate-y-1/2 ${getBarClass(entry)}`}
        style={place(entry.start, entry.end)}
      />
    </div>
  );
}

function Length({ entry }: { entry: Entry }) {
  return (
    <p className="text-right text-xs leading-6 md:col-start-3 lg:col-start-4">
      {entry.since ? <LiveDuration from={entry.since} /> : entry.length}
    </p>
  );
}

/** Waits for the signal to arrive, see components/signal.tsx. */
export function WorkTimeline() {
  const ref = useRef<HTMLDivElement>(null);

  const replay = () => {
    for (const animation of ref.current?.getAnimations({ subtree: true }) ??
      []) {
      if (
        animation instanceof CSSAnimation &&
        animation.animationName.startsWith("sweep")
      ) {
        animation.currentTime = 0;
      }
    }
  };

  return (
    <div
      ref={ref}
      data-timeline
      className="relative"
      style={
        { "--years": AGES.length, "--sweep": `${SWEEP_MS}ms` } as CSSProperties
      }
    >
      <div className={`max-md:hidden ${GRID} text-xs leading-8 text-muted`}>
        <span aria-hidden="true">Period</span>
        <span className="flex items-center justify-between md:pr-4">
          <span className="flex items-center gap-4">
            <span aria-hidden="true">Company</span>
            <button
              type="button"
              onClick={replay}
              aria-label="Replay timeline"
              className="group flex size-8 items-center justify-center -outline-offset-2 hover:text-foreground motion-reduce:hidden"
            >
              <RotateCcw
                className="size-3.5 transition-transform duration-500 group-hover:-rotate-180"
                aria-hidden="true"
              />
            </button>
          </span>
          <span aria-hidden="true" className="max-lg:hidden">
            Age
          </span>
        </span>
        <span aria-hidden="true" className="flex max-lg:hidden">
          {AGES.map((age, index) => (
            <span
              key={age}
              style={sweep(toPercent(age), toPercent(age + 1))}
              className={`sweep-age flex-1 pl-1 ${index === AGES.length - 1 ? "text-foreground" : ""}`}
            >
              {age}
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="text-right">
          Length
        </span>
      </div>

      <ol>
        {ROWS.map((row, index) => {
          const isFirst = index === 0;
          const isLast = index === ROWS.length - 1;
          const isGroup = row.jobs.length > 1;

          return (
            <li
              key={row.title}
              data-draw
              style={{ "--delay": `${index * 70}ms` } as CSSProperties}
              className={`${GRID} md:rule-t max-md:not-first:rule-t pen-fine pt-3 [--over-end:0.75rem] lg:pb-3 ${row.jobs.length === 0 ? "text-muted" : ""}`}
            >
              {/* One scale behind all bars of the row on large screens. */}
              <div
                aria-hidden="true"
                className={`year-grid -my-3 max-lg:hidden lg:col-start-3 lg:row-span-2 lg:row-start-1 ${isFirst ? "[--over-start:0.375rem]" : ""} ${isLast ? "[--over-end:0.75rem]" : ""}`}
              >
                <TodayLine
                  className={`${isFirst ? "-top-2" : ""} ${isLast ? "-bottom-3" : ""}`}
                />
              </div>
              <h3
                className={`md:col-start-2 md:row-start-1 md:pr-4 ${row.jobs.length > 0 ? "font-medium" : ""}`}
              >
                {row.title}
              </h3>
              <Length entry={row} />
              <p className="text-xs leading-6 max-md:col-span-2 md:col-start-1 md:row-start-1">
                {row.period}
              </p>
              {row.jobs.length === 0 && <Track entry={row} />}
              {/* Holds the bars of one company together. */}
              {isGroup && (
                <div
                  aria-hidden="true"
                  className="relative col-start-3 row-start-1 h-6 max-lg:hidden"
                >
                  <span
                    className="sweep-bar absolute top-1/2 flex h-2 -translate-y-1/2 items-center border-x border-current text-muted"
                    style={place(row.start, row.end)}
                  >
                    <span className="h-px flex-1 bg-current" />
                  </span>
                </div>
              )}
              {row.jobs.length > 0 && (
                <ul
                  className={`col-span-full grid grid-cols-subgrid text-muted md:row-start-2 ${isGroup ? "pt-1.5 lg:gap-y-1.5" : ""}`}
                >
                  {row.jobs.map((job) => (
                    <li
                      key={job.title}
                      className="col-span-full grid grid-cols-subgrid"
                    >
                      <h4 className="md:col-start-2 md:row-start-1 md:pr-4">
                        {job.title}
                      </h4>
                      {/* A single job has the same dates as the company. */}
                      {isGroup && (
                        <>
                          <Length entry={job} />
                          <p className="text-xs leading-6 max-md:col-span-2 md:col-start-1 md:row-start-1">
                            {job.period}
                          </p>
                        </>
                      )}
                      <Track entry={job} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
