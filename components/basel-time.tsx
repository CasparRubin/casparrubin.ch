"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Zurich",
  hour: "2-digit",
  minute: "2-digit",
});

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

export function BaselTime() {
  // Null on the server for the same reason as LiveAge: reading the clock there
  // would make the static route dynamic.
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(new Date()),
    () => null
  );

  if (time === null) return null;

  return (
    <span className="text-muted-foreground tabular-nums">
      , {time} local time
    </span>
  );
}
