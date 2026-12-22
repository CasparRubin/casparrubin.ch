"use client";

import { Contrast } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Switch theme"
      className="flex w-[calc(mod(100%,var(--cell))+2*var(--cell))] md:w-[calc(2*var(--cell))] lg:w-(--cell) shrink-0 items-center justify-center rule-l [--over-end:0.5rem] md:[--over-end:1.5rem] -outline-offset-2 hover:bg-foreground hover:text-background"
    >
      <Contrast className="size-5" aria-hidden="true" />
    </button>
  );
}
