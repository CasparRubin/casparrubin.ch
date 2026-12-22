import type { ReactNode } from "react";

import { LiveAge } from "@/components/live-age";
import {
  Cake,
  EmployerBar,
  FAMILY,
  formatMonth,
  getJobSpans,
  START,
  Tiles,
  toYears,
} from "@/components/timeline/parts";
import { BIRTH, EMPLOYERS } from "@/lib/site";

/** Family years before this one are squeezed, since nothing else starts there. */
const SQUEEZE_BEFORE = 2020;
const SQUEEZED_YEAR = 0.5;
const FAMILY_YEAR = 3.5;
const WORK_YEAR = 4.5;
/** Left edge of the bars, after the year labels. All sizes are in rem. */
const LABELS = 3;
const CAKE = 2.5;

function getYears(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

/** Year labels with a line each, and today marked at the top. */
function Axis({
  years,
  y,
  lineWidth = "100%",
  children,
}: {
  years: number[];
  y: (years: number) => number;
  /** Width of the year lines, the full width if left out. */
  lineWidth?: string;
  children?: ReactNode;
}) {
  return (
    <div aria-hidden="true">
      {years.map((year) => (
        <span
          key={year}
          className="absolute left-0 h-0.5 bg-foreground/20"
          style={{ top: `${y(year)}rem`, width: lineWidth }}
        >
          <span className="absolute top-0 left-0 -translate-y-1/2 bg-background pr-2 text-sm leading-none font-semibold tabular-nums">
            {year}
          </span>
        </span>
      ))}
      {children}
      <span className="absolute -top-1 left-0 z-10 -translate-y-1/2 bg-primary px-1.5 py-1 text-sm leading-none font-semibold text-ink">
        Today
      </span>
    </div>
  );
}

function Family({ end, grown }: { end: number; grown: boolean }) {
  const recent = (end - SQUEEZE_BEFORE) * FAMILY_YEAR;
  const y = (years: number) =>
    years >= SQUEEZE_BEFORE
      ? (end - years) * FAMILY_YEAR
      : recent + (SQUEEZE_BEFORE - years) * SQUEEZED_YEAR;
  const height = y(START);
  const age = Math.floor(end - START);
  const recentSlices = Math.round(end - SQUEEZE_BEFORE);

  return (
    <div className="relative" style={{ height: `${height}rem` }}>
      <Axis
        y={y}
        years={[2000, 2010, ...getYears(SQUEEZE_BEFORE, Math.floor(end))]}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -top-1 h-1 bg-primary"
      />

      <ul aria-label="Life">
        <li>
          <span
            aria-hidden="true"
            className="timeline-bar-y absolute top-0 bg-background"
            style={{
              left: `${LABELS}rem`,
              width: `${CAKE}rem`,
              height: `${height}rem`,
              transform: grown ? undefined : "scaleY(0)",
            }}
          >
            <span className="block" style={{ height: `${recent}rem` }}>
              <Cake years={recentSlices} vertical />
            </span>
            <span className="block" style={{ height: `${height - recent}rem` }}>
              <Cake years={age - recentSlices} vertical />
            </span>
          </span>
          <p
            className="absolute bottom-0 bg-background pt-2 pl-3 text-2xl leading-none font-bold"
            style={{ left: `${LABELS + CAKE}rem` }}
          >
            Born in {BIRTH.year}
            <LiveAge {...BIRTH} />
          </p>
        </li>
        {FAMILY.map(({ label, date, art, color }, index) => {
          const start = y(
            "month" in date
              ? toYears(date.year, date.month, date.day)
              : date.year
          );
          const lane = `(100% - ${LABELS + CAKE + 1.75}rem) / ${FAMILY.length}`;
          return (
            <li
              key={label}
              className="absolute top-0"
              style={{
                left: `calc(${LABELS + CAKE + 0.75}rem + (${lane} + 0.5rem) * ${index})`,
                width: `calc(${lane})`,
              }}
            >
              <span
                aria-hidden="true"
                className={`timeline-bar-y block ${color}`}
                style={{
                  height: `${start}rem`,
                  transform: grown ? undefined : "scaleY(0)",
                  transitionDelay: `${(index + 1) * 150}ms`,
                }}
              >
                <Tiles art={art} />
              </span>
              <span className="relative block bg-background py-2 text-[clamp(0.75rem,3.9vw,1.25rem)] leading-tight font-bold">
                {label}
                {"month" in date && <LiveAge {...date} />}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Work({ end, grown }: { end: number; grown: boolean }) {
  const y = (years: number) => (end - years) * WORK_YEAR;
  const first = EMPLOYERS[0].jobs[0].from;
  const height = y(toYears(...first));

  return (
    <div className="relative" style={{ height: `${height}rem` }}>
      <Axis
        y={y}
        years={getYears(first[0] + 1, Math.floor(end))}
        lineWidth={`${LABELS}rem`}
      >
        <span
          className="absolute -top-1 left-0 h-1 bg-primary"
          style={{ width: `${LABELS + 4.5}rem` }}
        />
      </Axis>

      <ul aria-label="Work experience">
        {EMPLOYERS.map(({ name, initials, jobs }, index) => {
          const spans = getJobSpans(jobs, end);
          // Two jobs can share a month. The newer bar wins, with a gap between.
          const next = EMPLOYERS[index + 1];
          const top = Math.max(
            y(spans[spans.length - 1].to),
            next ? y(toYears(...next.jobs[0].from)) + 0.25 : 0
          );
          const bottom = y(spans[0].from);
          return (
            <li key={name}>
              <span
                aria-hidden="true"
                className="timeline-bar-y absolute w-18"
                style={{
                  top: `${top}rem`,
                  height: `${bottom - top}rem`,
                  left: `${LABELS}rem`,
                  transform: grown ? undefined : "scaleY(0)",
                  transitionDelay: `${index * 150}ms`,
                }}
              >
                <EmployerBar initials={initials} spans={spans} vertical />
              </span>
              {/* Ends level with the start of the job, so that the text of a
                  short job can grow upward without touching its neighbor. */}
              <div
                className="absolute right-0 bg-background pl-3"
                style={{
                  left: `${LABELS + 4.5}rem`,
                  bottom: `${height - bottom + 0.5}rem`,
                }}
              >
                <p className="text-lg leading-tight font-bold min-[360px]:text-xl">
                  {name}
                </p>
                {[...jobs].reverse().map(({ title, from, to }) => (
                  <p
                    key={title}
                    className="mt-1.5 text-[0.8125rem] leading-snug min-[360px]:text-[0.9375rem]"
                  >
                    <span className="block font-semibold">{title}</span>
                    <span className="whitespace-nowrap">
                      {formatMonth(from)} to {to ? formatMonth(to) : "today"}
                    </span>
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** For small screens: today at the top, scrolling down into the past. */
export function VerticalTimeline(props: { end: number; grown: boolean }) {
  return (
    <div className="flex flex-col gap-32 pt-3">
      <Family {...props} />
      <Work {...props} />
    </div>
  );
}
