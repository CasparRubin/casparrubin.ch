"use client";

import { useEffect, useRef } from "react";

import {
  cancelRefresh,
  clearLogo,
  fillLogo,
  refreshFacts,
  refreshName,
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
/** Time between the end of the drawing and the refresh, and between refreshes. */
const REFRESH_PAUSE = 8000;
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

const WIDE = "(min-width: 90rem)";

/**
 * Both routes follow the ruled lines. The chart is reached along the header,
 * down the photo (or the screen edge on phones) and along the top of the
 * section. On wide screens Helvety is next to it, and the routes split below
 * the name. Otherwise they split at the end of the photo, and the one to
 * Helvety goes down the right edge. It ends as a frame around the logo.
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
  const headerY = find('[data-slot="intro"]').top;
  const forkX = isPhone ? right : find('[aria-label="Photos"]').left;
  const forkY = find('[aria-label="Experience"]').top;

  const isWide = window.matchMedia(WIDE).matches;
  const start: Point[] = [
    [nameX, name.top],
    [nameX, headerY],
  ];
  const toPhotoEnd: Point[] = [
    [forkX, headerY],
    [forkX, forkY],
  ];
  const trunk = isWide ? start : [...start, ...toPhotoEnd];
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
      ...(isWide ? toPhotoEnd : []),
      [first.left, forkY],
      [first.left, last.bottom],
    ];
    endLength = last.bottom - first.top;
    waitAt = [...start, ...toPhotoEnd];
  } else {
    const logo = find('[data-slot="helvety-logo"]');
    const logoRight = toEdge(logo.right);
    const logoBottom = logo.bottom - 1;
    const way: Point[] = isWide
      ? []
      : [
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
    if (isWide) corners.unshift(corners.pop()!);
    branch = [...way, ...corners, corners[0]];
    endLength = 2 * (logoRight - logo.left + logo.height - 1);
    waitAt = [...trunk, ...(isWide ? [corners[0]] : way)];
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

    const move = async (target: Target, via: Stop[]) => {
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
      const duration = times[times.length - 1];
      const easings = via.length > 2 ? [EASE_IN, EASE_OUT] : [EASE_IN_OUT];

      paths[target].setAttribute("d", path);
      paths[target].style.transition = "";
      paths[target].style.opacity = "1";
      await paths[target].animate(
        lits.map((lit, index) => ({
          ...toDash(lit),
          offset: times[index] / duration,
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
      const targets = new Set(arrived);
      await refreshName(sheet);
      if (stopped) return;
      await Promise.all([
        refreshFacts(sheet),
        ...[...targets].map(async (target) => {
          if (target === "chart") {
            // Ends as the line of today, which goes on pulsing.
            await move(target, ["name", "fork", "end"]);
            arrive(target, timeline);
          } else {
            await Promise.all([
              clearLogo(helvety),
              move(target, ["name", "fork", "end"]),
            ]);
            arrive(target, helvety);
            await fillLogo(helvety);
          }
        }),
      ]);
    };

    const repeat = async () => {
      while (!stopped) {
        // Lets the timeline finish first, also when it is replayed.
        do await pause(500);
        while (isDrawing());
        await pause(REFRESH_PAUSE);
        if (stopped) return;
        if (document.hidden || isDrawing()) continue;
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
      const isWide = window.matchMedia(WIDE).matches;
      const isStarted = views.chart.inView || views.helvety.inView;

      let onFork = () => {};
      const reachedFork = new Promise<void>((resolve) => {
        onFork = resolve;
      });

      const toChart = async () => {
        const isReady = isWide ? views.chart.inView : isStarted;
        if (fromName && isReady) {
          await move("chart", ["name", "fork", "end"]);
        } else {
          // Without the wide layout, the fork is also where it waits.
          if (fromName) {
            await move(
              "chart",
              isWide ? ["name", "fork", "wait"] : ["name", "fork"]
            );
          }
          onFork();
          if (stopped) return;
          await wait("chart", "wait", isWide ? views.chart.seen : started);
          if (stopped) return;
          await move("chart", ["wait", "end"]);
        }
        arrive("chart", timeline);
      };

      const toHelvety = async () => {
        let from: Stop[] = fromName ? ["name", "fork"] : ["fork"];
        // Stays one signal until the split can be seen.
        if (!isWide && !isStarted) {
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
      // Goes on with one of them if the other one has not been in view yet.
      Promise.race(both).then(repeat, () => {});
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
