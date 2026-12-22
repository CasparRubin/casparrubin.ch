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

const DECADES = [2000, 2010, 2020];

/** Year scale with a tick per year and a label per decade. */
function Ruler({
  end,
  position,
  side,
}: {
  end: number;
  position: (years: number) => number;
  side: "top" | "bottom";
}) {
  const top = side === "top";
  const years = Array.from(
    { length: Math.floor(end) - BIRTH.year },
    (_, index) => BIRTH.year + 1 + index
  );
  const edge = top ? "bottom-0" : "top-0";
  const label = `absolute font-semibold tabular-nums ${top ? "top-0" : "bottom-0"}`;
  return (
    <div
      aria-hidden="true"
      className={`relative h-12 border-foreground ${top ? "mb-6 border-b-2" : "mt-6 border-t-2"}`}
    >
      {years.map((year) => (
        <span
          key={year}
          className={`absolute w-0.5 bg-foreground ${edge} ${year % 10 === 0 ? "h-4" : "h-2"}`}
          style={{ left: `${position(year)}%` }}
        />
      ))}
      <span className={`${label} left-0`}>{BIRTH.year}</span>
      {DECADES.map((year) => (
        <span
          key={year}
          className={`${label} -translate-x-1/2`}
          style={{ left: `${position(year)}%` }}
        >
          {year}
        </span>
      ))}
      <span className={`${label} -right-1 bg-primary px-2 text-ink`}>
        Today
      </span>
    </div>
  );
}

/** Life events drawn to scale, from birth on the left to today on the right. */
export function HorizontalTimeline({
  end,
  grown,
}: {
  end: number;
  grown: boolean;
}) {
  const position = (years: number) => ((years - START) / (end - START)) * 100;

  return (
    <div className="relative">
      {DECADES.map((year) => (
        <span
          key={year}
          aria-hidden="true"
          className="absolute inset-y-12 w-0.5 bg-foreground/20"
          style={{ left: `${position(year)}%` }}
        />
      ))}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 -right-1 w-1 bg-primary"
      />

      <Ruler end={end} position={position} side="top" />

      <ul aria-label="Life" className="relative flex flex-col gap-2">
        <li>
          <p className="text-3xl font-bold">
            <span className="bg-background pr-4">
              Born in {BIRTH.year}
              <LiveAge {...BIRTH} />
            </span>
          </p>
          <div
            aria-hidden="true"
            className="timeline-bar mt-2 h-20 bg-background"
            style={{ transform: grown ? undefined : "scaleX(0)" }}
          >
            <Cake years={Math.floor(end - START)} />
          </div>
        </li>
        {FAMILY.map(({ label, date, art, color }, index) => {
          const left = position(
            "month" in date
              ? toYears(date.year, date.month, date.day)
              : date.year
          );
          return (
            <li key={label} className="relative h-20">
              <span
                aria-hidden="true"
                className={`timeline-bar absolute inset-y-0 right-0 ${color}`}
                style={{
                  left: `${left}%`,
                  transform: grown ? undefined : "scaleX(0)",
                  transitionDelay: `${(index + 1) * 150}ms`,
                }}
              >
                <Tiles art={art} />
              </span>
              <span
                className="absolute inset-y-0 flex items-center pr-4 text-3xl font-bold"
                style={{ right: `${100 - left}%` }}
              >
                <span className="bg-background py-1 whitespace-nowrap">
                  {label}
                  {"month" in date && <LiveAge {...date} />}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <ul
        aria-label="Work experience"
        className="relative mt-14 flex flex-col gap-2"
      >
        {EMPLOYERS.map(({ name, initials, jobs }, row) => {
          const spans = getJobSpans(jobs, end);
          const left = position(spans[0].from);
          const right = position(spans[spans.length - 1].to);
          return (
            <li key={name} className="relative flex min-h-24 items-center">
              <span
                aria-hidden="true"
                className="timeline-bar absolute inset-y-0"
                style={{
                  left: `${left}%`,
                  right: `${100 - right}%`,
                  transform: grown ? undefined : "scaleX(0)",
                  transitionDelay: `${(FAMILY.length + 1 + row) * 150}ms`,
                }}
              >
                <EmployerBar initials={initials} spans={spans} />
              </span>
              <div
                className="flex justify-end pr-4 text-right"
                style={{ width: `${left}%` }}
              >
                <div className="bg-background py-1 pl-2">
                  <p className="text-3xl leading-tight font-bold">{name}</p>
                  {jobs.map(({ title, from, to }) => (
                    <p
                      key={title}
                      className="mt-1.5 leading-snug font-medium text-balance"
                    >
                      {title},{" "}
                      <span className="whitespace-nowrap">
                        {formatMonth(from)} to {to ? formatMonth(to) : "today"}
                      </span>
                    </p>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Ruler end={end} position={position} side="bottom" />
    </div>
  );
}
