import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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

/** Work history, newest first, on one continuous line. */
export function Timeline({ employers }: { employers: readonly Employer[] }) {
  return (
    <ol>
      {employers.map(({ name, roles }) => {
        const start = roles[roles.length - 1].from.slice(0, 4);
        const end = roles[0].to?.slice(0, 4);

        return (
          <li
            key={name}
            className="group/employer relative pb-12 pl-8 last:pb-0 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-x-16 sm:pl-0"
          >
            <span
              aria-hidden="true"
              className="absolute top-3.5 -bottom-3.5 left-1.5 w-px bg-border group-last/employer:bottom-0 sm:left-36"
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-2 left-0 size-3 rounded-full border-2 ring-4 ring-background sm:left-[8.625rem]",
                end
                  ? "border-muted-foreground bg-background"
                  : "border-primary bg-primary"
              )}
            />
            <p className="hidden text-sm leading-7 text-muted-foreground tabular-nums sm:block sm:text-right">
              {start} – {end ?? "today"}
            </p>
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="text-lg font-semibold tracking-tight">{name}</h3>
                {!end && <Badge>Current</Badge>}
              </div>
              <ul className="mt-2 space-y-4">
                {roles.map(({ title, from, to }) => (
                  <li key={from}>
                    <p>{title}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      <Month value={from} /> –{" "}
                      {to ? <Month value={to} /> : "today"}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
