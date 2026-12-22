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
      <span className="block text-muted min-[120rem]:text-base">{lead} </span>
      <span
        data-slot="fact"
        className={`block leading-8 ${isMain ? "text-xl font-medium wide:text-2xl min-[120rem]:text-[1.75rem] min-[120rem]:leading-10" : "text-lg wide:text-xl min-[120rem]:text-[1.375rem]"}`}
      >
        {children}
      </span>
    </>
  );
}
