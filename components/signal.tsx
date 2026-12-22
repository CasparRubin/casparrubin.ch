"use client";

import { useEffect, useRef } from "react";

import {
  cancelRefresh,
  clearLogo,
  fillLogo,
  refreshFacts,
  refreshName,
  refreshPhotos,
} from "@/lib/refresh";

type Point = readonly [x: number, y: number];
/** Part of the route that is lit, as distances from its start. */
type Lit = readonly [from: number, to: number];

type Target = "chart" | "helvety";
/**
 * Places on a route: it starts at the name, splits at the fork and may have to
 * wait on the way until its target is in view.
 */
type Stop = "name" | "fork" | "wait" | "end";

interface Route {
  path: string;
  stops: Record<Stop, Lit>;
}

/** Length of the signal while it waits for its target to come into view. */
const WAITING_LENGTH = 90;
/** Time from the start of one refresh to the next, and the least rest between. */
const REFRESH_INTERVAL = 5000;
const REFRESH_REST = 300;
/** Leaves time for the name before and the logo after it. */
const REFRESH_MOVE = 2100;
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.5, 1)";
// These two meet at the same speed, for routes that go on after the fork.
const EASE_IN = "cubic-bezier(0.5, 0, 0.8, 0.7)";
const EASE_OUT = "cubic-bezier(0.2, 0.3, 0.5, 1)";

function getLength(points: Point[]) {
  return points
    .slice(1)
    .reduce(
      (sum, [x, y], index) =>
        sum + Math.abs(x - points[index][0]) + Math.abs(y - points[index][1]),
      0
    );
}

/**
 * Both routes follow the ruled lines and share the way along the header and
 * down the photo (or the screen edge on phones). They split at the top of the
 * work section: one goes along it to the chart, the other one down the right
 * edge to Helvety, where it ends as a frame around the logo.
 */
function getRoute(svg: SVGSVGElement, sheet: HTMLElement, target: Target) {
  const origin = svg.getBoundingClientRect();
  const find = (selector: string) =>
    sheet.querySelector(selector)!.getBoundingClientRect();
  const snap = ([x, y]: Point): Point => [
    Math.round(x - origin.left) + 0.5,
    Math.round(y - origin.top) + 0.5,
  ];

  const isPhone = !window.matchMedia("(min-width: 48rem)").matches;
  const name = find('[data-slot="name-line"]');
  // Lines sit on the first pixel after a box, except at the edge of the screen.
  const toEdge = (x: number) => (isPhone ? x - 1 : x);
  const right = toEdge(origin.right);
  const nameX = name.right;
  const headerY = find("#private").top;
  const forkX = isPhone ? right : find('[aria-label="Photos"]').left;
  const forkY = find("#work").top;

  const trunk: Point[] = [
    [nameX, name.top],
    [nameX, headerY],
    [forkX, headerY],
    [forkX, forkY],
  ];
  let branch: Point[];
  let endLength: number;
  let waitAt = trunk;

  if (target === "chart") {
    const isLarge = window.matchMedia("(min-width: 64rem)").matches;
    const lines = [...sheet.querySelectorAll('[data-slot="today-line"]')]
      .filter((line) => line.getClientRects().length > 0)
      .map((line) => line.getBoundingClientRect());
    const first = lines[0];
    const last = lines[isLarge ? lines.length - 1 : 0];
    branch = [
      [first.left, forkY],
      [first.left, last.bottom],
    ];
    endLength = last.bottom - first.top;
  } else {
    const logo = find('[data-slot="helvety-logo"]');
    const logoRight = toEdge(logo.right);
    const logoBottom = logo.bottom - 1;
    const way: Point[] = [
      [right, forkY],
      [right, logo.top],
    ];
    // Once around the logo, clockwise from the corner where it arrives.
    const corners: Point[] = [
      [logoRight, logo.top],
      [logoRight, logoBottom],
      [logo.left, logoBottom],
      [logo.left, logo.top],
    ];
    branch = [...way, ...corners, corners[0]];
    endLength = 2 * (logoRight - logo.left + logo.height - 1);
    waitAt = [...trunk, ...way];
  }

  const points = [...trunk, ...branch].map(snap);
  const total = getLength(points);
  const fork = getLength(trunk.map(snap));
  const wait = getLength(waitAt.map(snap));
  const route: Route = {
    path: `M${points.map((point) => point.join(" ")).join("L")}`,
    // The first and last stop cover the lines it takes over from and becomes.
    stops: {
      name: [0, name.height],
      fork: [fork - WAITING_LENGTH, fork],
      wait: [wait - WAITING_LENGTH, wait],
      end: [total - endLength, total],
    },
  };
  return route;
}

function toDash([from, to]: Lit) {
  return {
    strokeDasharray: `${to - from} 99999`,
    strokeDashoffset: `${-from}`,
  };
}

/** Resolves once the element has been in view. */
function watch(element: Element, threshold: number) {
  const state = { inView: false, seen: Promise.resolve(), stop: () => {} };
  state.seen = new Promise((resolve) => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        state.inView = true;
        observer.disconnect();
        resolve();
      },
      { threshold }
    );
    observer.observe(element);
    state.stop = () => observer.disconnect();
  });
  return state;
}

/**
 * Carries the line that fills in the name over to the work timeline and to
 * Helvety, which start to play when it arrives.
 */
export function Signal() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const sheet = svg?.parentElement;
    const timeline = sheet?.querySelector("[data-timeline]");
    const helvety = sheet?.querySelector('[data-slot="helvety-logo"]');
    const name = sheet?.querySelector('[data-slot="name-line"]');
    if (!svg || !sheet || !timeline || !helvety || !name) return;

    const play = (element: Element) => element.setAttribute("data-playing", "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      play(timeline);
      play(helvety);
      return;
    }

    let stopped = false;
    const paths: Record<Target, SVGPathElement> = {
      chart: svg.querySelector('[data-target="chart"]')!,
      helvety: svg.querySelector('[data-target="helvety"]')!,
    };
    const views = { chart: watch(timeline, 0.3), helvety: watch(helvety, 0.3) };
    // Jumping to the end of the page may skip the chart.
    const started = Promise.race([views.chart.seen, views.helvety.seen]);
    const isNameVisible = () => name.getBoundingClientRect().bottom > 0;

    const arrived = new Set<Target>();
    const waiting = new Map<Target, Stop>();
    // Keeps waiting signals on the lines when they move.
    const settle = () => {
      for (const [target, stop] of waiting) {
        const { path, stops } = getRoute(svg, sheet, target);
        paths[target].setAttribute("d", path);
        paths[target].animate([toDash(stops[stop]), toDash(stops[stop])], {
          duration: 0,
          fill: "forwards",
        });
      }
    };
    window.addEventListener("resize", settle);

    let forkTimer: number | undefined;
    const move = async (target: Target, via: Stop[], onFork?: () => void) => {
      const { path, stops } = getRoute(svg, sheet, target);
      const lits = via.map((stop) => stops[stop]);
      // Depends on the distance only, so both signals share the way to the fork.
      const times = [0];
      lits.slice(1).forEach((lit, index) => {
        const time = Math.min(
          1800,
          Math.max(500, (lit[1] - lits[index][1]) * 1.4)
        );
        times.push(times[index] + time);
      });
      const total = times[times.length - 1];
      const duration = onFork ? Math.min(total, REFRESH_MOVE) : total;
      const easings = via.length > 2 ? [EASE_IN, EASE_OUT] : [EASE_IN_OUT];

      paths[target].setAttribute("d", path);
      paths[target].style.transition = "";
      paths[target].style.opacity = "1";
      if (onFork) {
        forkTimer = window.setTimeout(
          onFork,
          (times[via.indexOf("fork")] / total) * duration
        );
      }
      await paths[target].animate(
        lits.map((lit, index) => ({
          ...toDash(lit),
          offset: times[index] / total,
          easing: easings[index] ?? "linear",
        })),
        { duration, fill: "forwards" }
      ).finished;
    };

    const wait = async (target: Target, stop: Stop, until: Promise<void>) => {
      waiting.set(target, stop);
      // The window may have changed while the signal was still moving.
      settle();
      await until;
      waiting.delete(target);
    };

    const arrive = (target: Target, element: Element) => {
      if (stopped) return;
      play(element);
      arrived.add(target);
      // The frame lingers around the logo while it fills in.
      if (target === "helvety") paths[target].style.transition = "opacity 1s";
      paths[target].style.opacity = "0";
    };

    let timer: number | undefined;
    const pause = (time: number) =>
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, time);
      });

    const isDrawing = () =>
      timeline
        .getAnimations({ subtree: true })
        .some(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "sweep-line" &&
            animation.playState === "running"
        );

    const refresh = async () => {
      const targets = [...arrived];
      // Nothing to do for a signal that is on its first way to the end.
      if (targets.length === 0 && !waiting.has("chart")) return;
      await refreshName(sheet);
      if (stopped) return;
      // The signal just ran down the edge of the photos.
      const onFork = () => refreshPhotos(sheet);
      if (targets.length === 0) {
        // Still at the top of the page, so it goes back to where it waits.
        if (!waiting.has("chart")) return;
        await Promise.all([
          refreshFacts(sheet),
          move("chart", ["name", "fork"], onFork),
        ]);
        return;
      }
      await Promise.all([
        refreshFacts(sheet),
        ...targets.map(async (target, index) => {
          const onlyOnce = index === 0 ? onFork : () => {};
          if (target === "chart") {
            // Ends as the line of today, which goes on pulsing.
            await move(target, ["name", "fork", "end"], onlyOnce);
            arrive(target, timeline);
          } else {
            await Promise.all([
              clearLogo(helvety),
              move(target, ["name", "fork", "end"], onlyOnce),
            ]);
            arrive(target, helvety);
            await fillLogo(helvety);
          }
        }),
      ]);
    };

    const repeat = async () => {
      let start = performance.now();
      while (!stopped) {
        const rest = start + REFRESH_INTERVAL - performance.now();
        await pause(Math.max(REFRESH_REST, rest));
        if (stopped) return;
        const wasDrawing = isDrawing();
        // Lets the timeline finish first, also when it is replayed.
        while (isDrawing()) await pause(REFRESH_REST);
        start = performance.now();
        if (wasDrawing || document.hidden) continue;
        await refresh().catch(() => {});
        // Whatever happened, the logo should not stay empty.
        cancelRefresh(sheet);
      }
    };

    const run = async () => {
      const filled = Promise.all(
        name.getAnimations().map((animation) => animation.finished)
      );
      // Whoever is already past the name does not have to wait for it.
      await Promise.race([
        filled,
        started.then(() => (isNameVisible() ? filled : undefined)),
      ]);
      if (stopped) return;

      const fromName = isNameVisible();
      const isStarted = views.chart.inView || views.helvety.inView;

      let onFork = () => {};
      const reachedFork = new Promise<void>((resolve) => {
        onFork = resolve;
      });

      const toChart = async () => {
        if (fromName && isStarted) {
          await move("chart", ["name", "fork", "end"]);
        } else {
          // The fork is also where it waits.
          if (fromName) await move("chart", ["name", "fork"]);
          onFork();
          if (stopped) return;
          await wait("chart", "wait", started);
          if (stopped) return;
          await move("chart", ["wait", "end"]);
        }
        arrive("chart", timeline);
      };

      const toHelvety = async () => {
        let from: Stop[] = fromName ? ["name", "fork"] : ["fork"];
        // Stays one signal until the split can be seen.
        if (!isStarted) {
          await started;
          // Leaves together with the other one, which may still be on its way.
          await reachedFork;
          if (stopped) return;
          from = ["fork"];
        }
        if (views.helvety.inView) {
          await move("helvety", [...from, "end"]);
        } else {
          await move("helvety", [...from, "wait"]);
          if (stopped) return;
          await wait("helvety", "wait", views.helvety.seen);
          if (stopped) return;
          await move("helvety", ["wait", "end"]);
        }
        arrive("helvety", helvety);
      };
      const both = [toChart(), toHelvety()];
      // Does not need both of them, or any while the signal waits at the fork.
      Promise.race([...both, reachedFork]).then(repeat, () => {});
      await Promise.all(both);
    };
    // Animations that get canceled reject, both ends should still show then.
    run().catch(() => {
      arrive("chart", timeline);
      arrive("helvety", helvety);
    });

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(forkTimer);
      cancelRefresh(sheet);
      window.removeEventListener("resize", settle);
      views.chart.stop();
      views.helvety.stop();
      for (const path of Object.values(paths)) {
        path.getAnimations().forEach((animation) => animation.cancel());
        path.style.transition = "";
        path.style.opacity = "0";
      }
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-slot="signal"
      className="pointer-events-none absolute inset-0 z-3 size-full overflow-visible"
    >
      {(["helvety", "chart"] as const).map((target) => (
        <path
          key={target}
          data-target={target}
          fill="none"
          stroke="var(--accent)"
          shapeRendering="crispEdges"
          style={{ opacity: 0 }}
        />
      ))}
    </svg>
  );
}
