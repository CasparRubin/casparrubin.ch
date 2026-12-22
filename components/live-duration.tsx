"use client";

import { useSyncExternalStore } from "react";

import { formatDuration } from "@/lib/site";

function subscribe() {
  return () => {};
}

/** Time since a month, empty on the server for the same reason as LiveAge. */
export function LiveDuration({ from }: { from: readonly [number, number] }) {
  return useSyncExternalStore(
    subscribe,
    () => {
      const now = new Date();
      return formatDuration(from, [now.getFullYear(), now.getMonth() + 1]);
    },
    () => null
  );
}
