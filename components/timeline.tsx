import type { Employer } from "@/lib/site";

const monthFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Month({ value }: { value: string }) {
  return (
    <time dateTime={value}>{monthFormat.format(new Date(`${value}-01`))}</time>
  );
}

/** As dark as possible while the text keeps a contrast of at least 4.5:1. */
const PAST_SECONDARY = "text-muted-foreground/75";

/** Marks the current job, brighter than the past dates around it. */
function Today() {
  return <span className="font-semibold text-foreground">today</span>;
}

/** Length of a period such as "2y & 2m", counting both the first and last month. */
function formatDuration(from: string, to?: string) {
  const start = new Date(`${from}-01`);
  const end = to ? new Date(`${to}-01`) : new Date();
  const total =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    end.getUTCMonth() -
    start.getUTCMonth() +
    1;
  const years = Math.floor(total / 12);
  const months = total % 12;

  return [years && `${years}y`, months && `${months}m`]
    .filter(Boolean)
    .join(" & ");
}

/**
 * The file is used as a mask, so that the logo takes the background colour.
 * Decorative, because the name is right next to it.
 */
function EmployerLogo({
  logo: { src, width, height },
  current,
}: {
  logo: Employer["logo"];
  current: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`mt-4 block shrink-0 ${current ? "bg-foreground sm:mt-0" : "bg-muted-foreground/60 sm:mt-1"}`}
      style={{
        width: `${width / 16}rem`,
        height: `${height / 16}rem`,
        mask: `url(${src}) center / contain no-repeat`,
      }}
    />
  );
}

/** Work history, newest first, on one continuous line. */
export function Timeline({ employers }: { employers: readonly Employer[] }) {
  return (
    <ol>
      {employers.map(({ name, logo, unit, roles }) => {
        const { from } = roles[roles.length - 1];
        const { to } = roles[0];
        const start = from.slice(0, 4);
        const end = to?.slice(0, 4);
        /* Everything in the past is one step darker than the current job. */
        const secondary = end ? PAST_SECONDARY : "text-muted-foreground";

        return (
          <li
            key={name}
            className={`relative pb-12 pl-8 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-x-16 sm:pl-0 ${end ? "text-muted-foreground" : ""}`}
          >
            <span
              aria-hidden="true"
              className="absolute top-3.5 -bottom-3.5 left-[6px] w-px bg-border sm:left-36"
            />
            <span
              aria-hidden="true"
              className={`absolute top-[calc(0.875rem-6.5px)] left-0 size-[13px] rounded-full border-2 bg-background ring-4 ring-background sm:left-[calc(9rem-6px)] ${end ? "border-muted-foreground/75" : "border-transparent"}`}
            >
              {!end && (
                <svg
                  viewBox="0 0 13 13"
                  className="absolute top-[-2px] left-[-2px] size-[13px] overflow-visible fill-primary"
                >
                  <circle
                    cx="6.5"
                    cy="6.5"
                    r="6.5"
                    className="animate-halo motion-reduce:hidden"
                  />
                  <circle cx="6.5" cy="6.5" r="6.5" />
                </svg>
              )}
            </span>
            <div
              className={`hidden text-sm tabular-nums sm:block sm:text-right ${secondary}`}
            >
              <p className="leading-7">
                {start} – {end ?? <Today />}
              </p>
              <p className="font-mono text-xs">{formatDuration(from, to)}</p>
            </div>
            <div>
              <div className="sm:flex sm:items-start sm:justify-between sm:gap-8">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    {name}
                  </h3>
                  <p className={`text-sm text-pretty ${secondary}`}>
                    {unit.join(" / ")}
                  </p>
                </div>
                <EmployerLogo logo={logo} current={!end} />
              </div>
              <ul className="mt-4 space-y-4 md:space-y-2">
                {roles.map(({ title, from, to }) => (
                  <li
                    key={from}
                    className="md:flex md:items-baseline md:justify-between md:gap-6"
                  >
                    <p>{title}</p>
                    {/* A single role has the same dates as the left column. */}
                    <p
                      className={`mt-1 font-mono text-xs whitespace-nowrap md:mt-0 ${secondary} ${roles.length === 1 ? "sm:hidden" : ""}`}
                    >
                      <Month value={from} /> –{" "}
                      {to ? <Month value={to} /> : <Today />}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
      <li className="relative pb-24 pl-8 sm:pl-44">
        <span
          aria-hidden="true"
          className="absolute top-3.5 bottom-0 left-[6px] w-px mask-b-from-0% bg-border sm:left-36"
        />
        <span
          aria-hidden="true"
          className="absolute top-[calc(0.875rem-6.5px)] left-0 size-[13px] rounded-full border-2 border-muted-foreground/75 bg-background sm:left-[calc(9rem-6px)]"
        />
        <p className={`text-lg tracking-tight ${PAST_SECONDARY}`}>Studies</p>
      </li>
    </ol>
  );
}
