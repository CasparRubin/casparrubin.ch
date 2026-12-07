"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

function subscribe() {
  return () => {};
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // `resolvedTheme` is only known on the client (storage/system preference), so
  // keep the server and hydration render identical and update after mounting.
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const ariaLabel =
    !isHydrated || resolvedTheme === undefined
      ? "Switch theme"
      : resolvedTheme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={ariaLabel}
      className="size-9 rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border/80 hover:bg-muted/70 hover:text-foreground"
    >
      <span className="relative flex size-4 items-center justify-center">
        <Sun
          aria-hidden="true"
          className="absolute size-4 scale-100 rotate-0 transition-all duration-300 dark:scale-0 dark:-rotate-90"
        />
        <Moon
          aria-hidden="true"
          className="absolute size-4 scale-0 rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0"
        />
      </span>
    </Button>
  );
}
