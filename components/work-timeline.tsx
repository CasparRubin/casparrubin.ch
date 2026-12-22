"use client";

import { useRef, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";

import { LiveDuration } from "@/components/live-duration";
import { SketchFrame } from "@/components/sketch";
import {
  BIRTH,
  EMPLOYERS,
  formatDuration,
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
  start: number;
  end: number;
  /** Where the length counts from, for the job that is still running. */
  since?: Month;
  length?: string;
}

interface Row extends Entry {
  /** Newest first. */
  jobs: Entry[];
}

function toEntry(title: string, from: Month, to?: Month): Entry {
  return {
    title,
    start: toAge(from[0], from[1] - 1),
    end: to ? toAge(...to) : toAge(NOW_YEAR, NOW_MONTH),
    ...(to ? { length: formatDuration(from, to) } : { since: from }),
  };
}

/** Current employer on top, down to studies at the bottom. */
const ROWS: Row[] = [
  ...[...EMPLOYERS].reverse().map(({ name, jobs }) => ({
    ...toEntry(name, jobs[0].from, jobs[jobs.length - 1].to),
    jobs: [...jobs]
      .reverse()
      .map(({ title, from, to }) => toEntry(title, from, to)),
  })),
  {
    title: "Studies",
    start: FIRST_AGE,
    end: toAge(FIRST_MONTH[0], FIRST_MONTH[1] - 1),
    jobs: [],
  },
];

const TODAY = toPercent(toAge(NOW_YEAR, NOW_MONTH));

/** The today line travels from studies to now, synced to scroll or replayed snappily. */
const SWEEP_MS = 1400;

function sweep(from: number, to: number) {
  return {
    "--at": `${Math.round((from / TODAY) * SWEEP_MS)}ms`,
    "--for": `${Math.round(((to - from) / TODAY) * SWEEP_MS)}ms`,
  } as CSSProperties;
}

function place(from: number, to: number) {
  const start = toPercent(from);
  const end = toPercent(to);
  return { left: `${start}%`, right: `${100 - end}%`, ...sweep(start, end) };
}

/** Shared 2-column layout on md+: Label (+ duration badge) | Wide age chart. */
const ROW_GRID =
  "grid grid-cols-1 md:grid-cols-[minmax(17rem,23rem)_minmax(0,1fr)] md:items-center md:gap-x-6 lg:grid-cols-[minmax(20rem,27rem)_minmax(0,1fr)]";

function DurationValue({ entry }: { entry: Entry }) {
  if (entry.since) return <LiveDuration from={entry.since} />;
  if (entry.length) return <>{entry.length}</>;
  return null;
}

/** Distinct pill badge for years/months placed behind company and job titles. */
function DurationBadge({ entry }: { entry: Entry }) {
  if (!entry.since && !entry.length) return null;
  const isCurrent = Boolean(entry.since);
  return (
    <span
      className={`ml-2 inline-block rounded-xs border px-1.5 py-px align-baseline text-[0.6875rem] leading-4 font-semibold tracking-tight whitespace-nowrap tabular-nums ${
        isCurrent
          ? "border-accent/35 bg-accent/12 text-accent"
          : "border-line/45 bg-foreground/[0.05] text-foreground/80"
      }`}
    >
      <DurationValue entry={entry} />
    </span>
  );
}

/** Hand-hatched timeline bar with crisp, high-contrast duration rendered inside. */
function Bar({ entry }: { entry: Entry }) {
  const isCurrent = Boolean(entry.since);
  const isPast = Boolean(entry.length);
  const hasDuration = isCurrent || isPast;

  return (
    <div
      aria-hidden="true"
      className="relative h-7 max-md:mt-1.5 md:col-start-2 md:row-start-1"
    >
      <span
        className={`sweep-bar absolute top-1/2 flex h-6 -translate-y-1/2 items-center justify-center ${
          isCurrent
            ? "bg-accent text-background"
            : isPast
              ? "bg-background text-foreground"
              : "h-4 mask-l-from-0% text-foreground/65"
        }`}
        style={place(entry.start, entry.end)}
      >
        {!isCurrent && (
          <svg
            aria-hidden="true"
            className="absolute inset-0 block size-full overflow-hidden"
          >
            <rect width="100%" height="100%" fill="url(#sketch-bar-hatch)" />
          </svg>
        )}
        {isPast && <SketchFrame className="text-foreground/75" />}
        {hasDuration && (
          <span
            className={`relative z-1 rounded-xs px-1.5 py-0.5 text-xs leading-none font-semibold whitespace-nowrap tabular-nums ${
              isCurrent
                ? "bg-accent text-background"
                : "bg-background text-foreground shadow-[0_0_0_1px_var(--line-fine)]"
            }`}
          >
            <DurationValue entry={entry} />
          </span>
        )}
      </span>

      {/* Gentle pulse ONLY on the current job */}
      {isCurrent && (
        <span
          className="sweep-line pointer-events-none absolute inset-x-0 inset-y-0 z-2"
          style={{ "--today": `${TODAY}%` } as CSSProperties}
        >
          <span
            className="sweep-pulse absolute inset-y-0 w-px bg-accent"
            style={{ left: `${TODAY}%` }}
          />
        </span>
      )}
    </div>
  );
}

/** Starts when the scroll-linked orange signal reaches Work. */
export function WorkTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const replayTimer = useRef<number | undefined>(undefined);

  const replay = () => {
    const root = ref.current;
    if (!root) return;
    root.setAttribute("data-replaying", "");
    root.setAttribute("data-playing", "");
    window.clearTimeout(replayTimer.current);
    for (const animation of root.getAnimations({ subtree: true })) {
      if (
        animation instanceof CSSAnimation &&
        animation.animationName.startsWith("sweep")
      ) {
        animation.currentTime = 0;
        animation.play();
      }
    }
    replayTimer.current = window.setTimeout(() => {
      root.removeAttribute("data-replaying");
    }, SWEEP_MS + 100);
  };

  return (
    <div
      ref={ref}
      data-timeline
      className="relative px-5 pb-7 lg:px-7"
      style={
        { "--years": AGES.length, "--sweep": `${SWEEP_MS}ms` } as CSSProperties
      }
    >
      {/* Minimal age ruler aligned directly over the chart column */}
      <div className={`${ROW_GRID} mb-2 pt-1`}>
        <div className="flex items-center md:col-start-1">
          <button
            type="button"
            onClick={replay}
            aria-label="Replay timeline"
            className="group -ml-1.5 flex size-7 items-center justify-center text-muted transition-colors hover:text-foreground motion-reduce:hidden"
          >
            <RotateCcw
              className="size-3.5 transition-transform duration-500 group-hover:-rotate-180"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="md:col-start-2">
          <div
            aria-hidden="true"
            className="flex text-[0.6875rem] leading-5 text-muted tabular-nums"
          >
            {AGES.map((age, index) => (
              <span
                key={age}
                style={sweep(toPercent(age), toPercent(age + 1))}
                className={`sweep-age flex-1 pl-0.5 ${
                  index === AGES.length - 1
                    ? "font-medium text-accent"
                    : "max-sm:odd:text-transparent"
                }`}
              >
                {age}
              </span>
            ))}
          </div>

          {/* Hand-drawn wobbly ruler baseline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 6"
            preserveAspectRatio="none"
            className="pointer-events-none block h-1.5 w-full text-line"
          >
            <path
              d="M0 3.2 Q110 1.8 220 3.5 T400 2.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.7"
            />
          </svg>
        </div>
      </div>

      {/* Unified chart area: continuous year-grid + calm today-line, zero horizontal separators */}
      <div className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${ROW_GRID}`}
        >
          <div className="year-grid relative h-full md:col-start-2 [--over-end:0.5rem] [--over-start:0.25rem]">
            {/* Static anchor at TODAY% so the scroll trace always targets the exact current line */}
            <span
              data-slot="today-anchor"
              className="pointer-events-none absolute inset-y-0 w-px"
              style={{ left: `${TODAY}%` }}
            />
            <span
              className="sweep-line absolute inset-x-0 -inset-y-1 z-1"
              style={{ "--today": `${TODAY}%` } as CSSProperties}
            >
              <span
                data-slot="today-line"
                className="absolute inset-y-0 w-px bg-accent/60"
                style={{ left: `${TODAY}%` }}
              />
            </span>
          </div>
        </div>

        <ol className="relative z-1 space-y-5 pt-1">
          {ROWS.map((row) => {
            const isStudies = row.jobs.length === 0;
            const isGroup = row.jobs.length > 1;

            return (
              <li key={row.title} className={isStudies ? "text-muted" : ""}>
                <div className={ROW_GRID}>
                  <h3
                    className={`text-sm leading-5 md:col-start-1 ${
                      isStudies
                        ? "font-normal text-muted"
                        : "font-semibold text-foreground"
                    }`}
                  >
                    {row.title}
                    <DurationBadge entry={row} />
                  </h3>
                  {isStudies && <Bar entry={row} />}
                  {isGroup && (
                    <div
                      aria-hidden="true"
                      className="relative hidden h-5 md:col-start-2 md:block"
                    >
                      <span
                        className="sweep-bar absolute top-1/2 flex h-2 -translate-y-1/2 items-center border-x border-line text-line"
                        style={place(row.start, row.end)}
                      >
                        <span className="h-px flex-1 bg-current" />
                      </span>
                    </div>
                  )}
                </div>

                {row.jobs.length > 0 && (
                  <ul className="mt-1.5 space-y-2">
                    {row.jobs.map((job) => (
                      <li key={job.title} className={ROW_GRID}>
                        <h4 className="text-xs leading-5 text-muted md:col-start-1">
                          {job.title}
                          {isGroup && <DurationBadge entry={job} />}
                        </h4>
                        <Bar entry={job} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
