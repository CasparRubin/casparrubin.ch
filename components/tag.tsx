import type { ReactNode } from "react";

/** Tells jobs and private work apart. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block border border-line px-1.5 text-xs leading-5 whitespace-nowrap text-foreground">
      {children}
    </span>
  );
}
