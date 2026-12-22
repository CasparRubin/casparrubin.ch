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
      className="size-13 bg-background text-foreground hover:bg-foreground hover:text-background focus-visible:ring-3 focus-visible:ring-primary dark:hover:bg-foreground"
    >
      <span className="relative flex size-5 items-center justify-center">
        <Sun
          aria-hidden="true"
          className="absolute size-5 scale-100 rotate-0 transition-all duration-300 dark:scale-0 dark:-rotate-90"
        />
        <Moon
          aria-hidden="true"
          className="absolute size-5 scale-0 rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0"
        />
      </span>
    </Button>
  );
}
