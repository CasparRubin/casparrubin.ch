import type { ReactNode } from "react";

import { SketchFrame } from "@/components/sketch";

/** Tells jobs and private work apart. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block -rotate-[0.6deg] bg-foreground/[0.03] px-2.5 py-0.5 text-xs leading-5 whitespace-nowrap text-foreground/90">
      <SketchFrame className="text-line/85" />
      {children}
    </span>
  );
}
