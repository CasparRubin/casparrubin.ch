"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { HorizontalTimeline } from "@/components/timeline/horizontal";
import { toYears } from "@/components/timeline/parts";
import { VerticalTimeline } from "@/components/timeline/vertical";
import { SITE_LAST_MODIFIED } from "@/lib/site";

const BUILT = Number(SITE_LAST_MODIFIED.slice(0, 4)) + 1;

function subscribe() {
  return () => {};
}

function readToday() {
  const now = new Date();
  return toYears(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Life and work drawn to scale: across on wide screens, down on small ones. */
export function Timeline() {
  // Null on the server for the same reason as LiveAge.
  const today = useSyncExternalStore(subscribe, readToday, () => null);
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  // The bars grow once the timeline scrolls into view.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const props = { end: today ?? BUILT, grown: today !== null && seen };

  return (
    <div ref={ref}>
      <div className="md:hidden">
        <VerticalTimeline {...props} />
      </div>
      <div className="hidden md:block">
        <HorizontalTimeline {...props} />
      </div>
    </div>
  );
}
