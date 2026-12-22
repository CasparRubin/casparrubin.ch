import { Fragment, type ReactNode } from "react";

import { NAME, NICKNAMES } from "@/lib/site";

/** Heights in em from the top of a line, the same as in name-guides. */
const GUIDES = [
  { label: "cap", top: 0.29 },
  { label: "x", top: 0.47 },
  { label: "base", top: 1.02 },
] as const;

const PARTS = [
  { label: "first name", text: NAME.first, nicknames: NICKNAMES.first },
  { label: "middle name", text: NAME.middle, nicknames: NICKNAMES.middle },
  { label: "last name", text: NAME.last, nicknames: [] },
];

/** The parts of the name, with room for a dimension mark below each of them. */
function Parts({
  children,
}: {
  children: (part: (typeof PARTS)[number]) => ReactNode;
}) {
  return PARTS.map((part) => (
    <Fragment key={part.label}>
      <span className="relative inline-block pb-(--marks)">
        {children(part)}
      </span>{" "}
    </Fragment>
  ));
}

/**
 * The name as a type drawing. The font is monospaced, so every letter fills one
 * cell of the grid that the whole sheet uses. The letters start as outlines and are filled in on load.
 */
export function NameDrawing() {
  return (
    <div
      data-slot="name"
      className="relative [--marks:2.125rem] text-[calc(var(--cell)/0.6)] leading-[1.32] font-medium"
    >
      {/* On the grid of the sheet, but some lines are longer than others. */}
      <div
        aria-hidden="true"
        className="cells absolute inset-y-0 right-0 -left-(--cell)"
      />
      <div
        aria-hidden="true"
        className="cells absolute -top-5 right-0 bottom-0 -left-(--cell) [--every:3]"
      />
      <div
        aria-hidden="true"
        className="cells absolute -top-2 right-0 -bottom-14 -left-(--cell) [--every:5] [--fade-end:3.5rem]"
      />
      <div
        aria-hidden="true"
        className="name-guides absolute inset-y-0 right-0 -left-(--cell)"
      />
      {GUIDES.map(({ label, top }) => (
        <span
          key={label}
          aria-hidden="true"
          className="absolute right-3 h-0 max-lg:hidden"
          style={{ top: `${top}em` }}
        >
          <span className="block -translate-y-1/2 bg-background px-1 text-[0.625rem] leading-none font-normal text-muted">
            {label}
          </span>
        </span>
      ))}
      <div className="relative w-fit">
        <span aria-hidden="true" className="name-outline absolute inset-0">
          <Parts>{({ text }) => text}</Parts>
        </span>
        <h1 className="name-fill relative">
          <Parts>{({ text }) => text}</Parts>
        </h1>
        <p className="sr-only">
          Nicknames: {NICKNAMES.first.join(" and ")} for {NAME.first},{" "}
          {NICKNAMES.middle.join(" and ")} for {NAME.middle}
        </p>
        <span aria-hidden="true" className="name-fill absolute inset-0">
          <Parts>
            {({ label, text, nicknames }) => (
              <>
                <span className="invisible">{text}</span>
                <span className="absolute -right-px bottom-0 left-0 text-center text-[0.6875rem] leading-4 font-normal text-muted">
                  <span className="flex h-3 items-center border-x border-line">
                    <span className="h-px flex-1 bg-line" />
                    <span className="bg-background px-1.5">{label}</span>
                    <span className="h-px flex-1 bg-line" />
                  </span>
                  <span className="block h-4 text-foreground">
                    <span className="bg-background px-1.5">
                      {nicknames.join(", ")}
                    </span>
                  </span>
                </span>
              </>
            )}
          </Parts>
        </span>
        <span
          aria-hidden="true"
          data-slot="name-trail"
          className="name-trail absolute inset-0 text-accent opacity-0"
        >
          <Parts>{({ text }) => text}</Parts>
        </span>
        <span
          aria-hidden="true"
          data-slot="name-line"
          className="name-line pointer-events-none absolute inset-x-0 -inset-y-2"
        >
          <span className="absolute inset-y-0 -right-px w-px bg-accent" />
        </span>
      </div>
    </div>
  );
}
