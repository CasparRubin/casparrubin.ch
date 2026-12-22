import { cn } from "@/lib/utils";
import { drawInitials } from "@/lib/initials";
import {
  DOG,
  drawCake,
  GIRL,
  HEARTS,
  tileMask,
  toPath,
  type PixelArt,
} from "@/lib/pixel-art";
import {
  BIRTH,
  DAUGHTER_BIRTH,
  DOG_BIRTH,
  MARRIED_YEAR,
  type Employer,
} from "@/lib/site";

export function toYears(year: number, month = 1, day = 1) {
  return year + (month - 1) / 12 + (day - 1) / 365;
}

export const START = toYears(BIRTH.year, BIRTH.month, BIRTH.day);

export const FAMILY = [
  { label: "One dog", date: DOG_BIRTH, art: DOG, color: "text-foreground" },
  {
    label: `Married in ${MARRIED_YEAR}`,
    date: { year: MARRIED_YEAR },
    art: HEARTS,
    color: "text-foreground",
  },
  {
    label: "One daughter",
    date: DAUGHTER_BIRTH,
    art: GIRL,
    color: "text-primary",
  },
] as const;

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

export function formatMonth([year, month]: readonly [number, number]) {
  return `${MONTHS[month - 1]} ${year}`;
}

export interface JobSpan {
  title: string;
  from: number;
  to: number;
  current: boolean;
}

/**
 * Months are inclusive, so a job ends where the next month begins, unless the
 * next job at the same place started earlier.
 */
export function getJobSpans(jobs: Employer["jobs"], end: number): JobSpan[] {
  return jobs.map(({ title, from, to }, index) => {
    const next = jobs[index + 1];
    return {
      title,
      from: toYears(...from),
      to: next ? toYears(...next.from) : to ? toYears(to[0], to[1] + 1) : end,
      current: !to,
    };
  });
}

/** Solid bar in the text color with small copies of a drawing cut out. */
export function Tiles({
  art,
  className = "",
}: {
  art: PixelArt;
  className?: string;
}) {
  return (
    <span className={`block size-full bg-current ${className}`}>
      <span
        className="block size-full bg-background"
        style={{ mask: tileMask(art) }}
      />
    </span>
  );
}

/** Candles point up, or to the right when the cake stands on its side. */
export function Cake({
  years,
  vertical = false,
}: {
  years: number;
  vertical?: boolean;
}) {
  const { width, height, icing, filling } = drawCake(years);
  return (
    <svg
      viewBox={vertical ? `0 0 ${height} ${width}` : `0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className="block size-full"
    >
      <g transform={vertical ? `translate(${height} 0) rotate(90)` : undefined}>
        <path d={icing} fill="currentColor" />
        <path d={filling} className="fill-primary" />
      </g>
    </svg>
  );
}

/** Stacked in narrow bars, side by side in wide ones, solid in tiny ones. */
function InitialTiles({ initials }: { initials: string }) {
  return (
    <>
      <Tiles art={drawInitials(initials, true)} className="initials-stacked" />
      <Tiles
        // Extra space on both sides keeps neighboring words apart.
        art={drawInitials(initials, false).map((row) => `.${row}.`)}
        className="initials-wide"
      />
    </>
  );
}

/** A single letter cut out of the middle of the whole bar. */
function CenteredLetter({ letter }: { letter: string }) {
  const art = drawInitials(letter, false);
  return (
    <svg
      viewBox={`0 0 ${art[0].length} ${art.length}`}
      shapeRendering="crispEdges"
      className="absolute inset-0 m-auto h-3/5 w-2/5 text-background"
    >
      <path d={toPath(art)} fill="currentColor" />
    </svg>
  );
}

/** One bar per employer, divided where a new job started. */
export function EmployerBar({
  initials,
  spans,
  vertical = false,
}: {
  initials: string;
  spans: JobSpan[];
  vertical?: boolean;
}) {
  const from = spans[0].from;
  const to = spans[spans.length - 1].to;
  const single = initials.length === 1;
  const [startSide, endSide] = vertical ? ["bottom", "top"] : ["left", "right"];
  return (
    <>
      {spans.map((span, index) => (
        <span
          key={span.title}
          className={cn(
            "initials-bar absolute",
            vertical ? "inset-x-0" : "inset-y-0",
            span.current ? "text-primary" : "text-foreground",
            index > 0 &&
              !single &&
              (vertical ? "border-b-4" : "border-l-4") + " border-background"
          )}
          style={{
            [startSide]: `${((span.from - from) / (to - from)) * 100}%`,
            [endSide]: `${((to - span.to) / (to - from)) * 100}%`,
          }}
        >
          {single ? (
            <>
              <span className="block size-full bg-current" />
              {index > 0 && (
                // Notches mark the new job without cutting the bar.
                <span
                  className={cn(
                    "absolute border-background",
                    vertical
                      ? "inset-x-0 bottom-0 h-1 border-x-10"
                      : "inset-y-0 left-0 w-1 border-y-10"
                  )}
                />
              )}
            </>
          ) : (
            <InitialTiles initials={initials} />
          )}
        </span>
      ))}
      {single && <CenteredLetter letter={initials} />}
    </>
  );
}
