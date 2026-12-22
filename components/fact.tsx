import type { ReactNode } from "react";

/** Reads as one sentence, with the part that matters in large below the rest. */
export function Fact({
  lead,
  isMain = false,
  children,
}: {
  lead: string;
  isMain?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <span className="block text-xs leading-5 tracking-wide text-muted">
        {lead}{" "}
      </span>
      <span
        data-slot="fact"
        className={`block tabular-nums ${
          isMain
            ? "mt-0.5 text-2xl leading-8 font-semibold tracking-tight text-foreground lg:text-[1.625rem] lg:leading-9"
            : "mt-0.5 text-base leading-6 font-medium text-foreground lg:text-lg lg:leading-7"
        }`}
      >
        {children}
      </span>
    </>
  );
}
