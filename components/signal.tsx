"use client";

import { useEffect, useRef } from "react";

type Point = readonly [x: number, y: number];

interface ScrollRoute {
  path: string;
  total: number;
  startLength: number;
  workStartLength: number;
  workEndLength: number;
  helvetyStartLength: number;
}

/** Length of the bright leading orange stroke at the scroll head. */
const HEAD_LENGTH = 115;

/** Pool of tiny hand-drawn ink sparks that pop around the moving nib. */
const SPARK_SHAPES = [
  "M-3 0 L3 0", // tiny ink dash
  "M-2.5 0 L2.5 0 M0 -2.5 L0 2.5", // tiny crosshair +
  "M-2.2 -1.8 L2.4 1.6", // angled pen flick
  "M-1.5 0 A1.5 1.5 0 1 0 1.5 0 A1.5 1.5 0 1 0 -1.5 0", // tiny ink drop
  "M-2.5 1.5 Q0 -1.5 2.5 1.2", // tiny sketch arc
] as const;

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
 * Groups visible photo cards into rows and returns an orthogonal path that
 * weaves cleanly through the gaps (gutters) between the photos.
 */
function buildPhotoWeave(
  photosEl: Element,
  entryTop: number,
  exitY: number,
  leftEdge: number,
  rightEdge: number
): Point[] {
  const rects = [...photosEl.querySelectorAll('[data-slot="photo"]')]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0);

  if (rects.length < 2) {
    return [
      [rightEdge, entryTop],
      [rightEdge, exitY],
    ];
  }

  // Group cards into visual rows by their top coordinate.
  const rows: DOMRect[][] = [];
  for (const rect of rects) {
    const existing = rows.find((row) => Math.abs(row[0].top - rect.top) < 24);
    if (existing) {
      existing.push(rect);
    } else {
      rows.push([rect]);
    }
  }
  rows.sort((a, b) => a[0].top - b[0].top);
  for (const row of rows) {
    row.sort((a, b) => a.left - b.left);
  }

  const cols = rows[0].length;
  // Vertical gutter X coordinates between adjacent columns.
  const vGutters: number[] = [];
  for (let c = 0; c < cols - 1; c++) {
    vGutters.push((rows[0][c].right + rows[0][c + 1].left) / 2);
  }

  // Horizontal gutter Y coordinates between adjacent rows.
  const hGutters: number[] = [];
  for (let r = 0; r < rows.length - 1; r++) {
    const rowBottom = Math.max(...rows[r].map((rect) => rect.bottom));
    const nextTop = Math.min(...rows[r + 1].map((rect) => rect.top));
    hGutters.push((rowBottom + nextTop) / 2);
  }

  const topGutter = Math.max(entryTop, rows[0][0].top - 8);

  // Multi-column (2-row) desktop layout (e.g. 7x2 or 4x2): weave cleanly
  // through evenly spaced vertical gutters and the horizontal row gap.
  if (cols >= 4 && hGutters.length >= 1) {
    const g1 = vGutters[0];
    const gMid = vGutters[Math.floor((vGutters.length - 1) / 2)];
    const gLast = vGutters[vGutters.length - 1];
    const midY = hGutters[0];
    return [
      [g1, entryTop],
      [g1, midY],
      [gMid, midY],
      [gMid, topGutter],
      [gLast, topGutter],
      [gLast, exitY],
    ];
  }

  // 2-column (4-row) mobile/tablet layout: zig-zag through the horizontal gaps
  // between rows and down the center vertical gutter.
  if (vGutters.length >= 1 && hGutters.length >= 1) {
    const centerX = vGutters[0];
    const pts: Point[] = [[centerX, entryTop]];
    hGutters.forEach((gy, idx) => {
      const edgeX = idx % 2 === 0 ? rightEdge : leftEdge;
      pts.push([centerX, gy], [edgeX, gy]);
      if (idx + 1 < hGutters.length) {
        pts.push([edgeX, hGutters[idx + 1]], [centerX, hGutters[idx + 1]]);
      } else {
        pts.push([edgeX, exitY]);
      }
    });
    return pts;
  }

  return [
    [rightEdge, entryTop],
    [rightEdge, exitY],
  ];
}

/**
 * Builds one continuous orthogonal drafting path through the sheet:
 * name -> weaving between the Photos -> down into Work today-line -> around the Helvety logo.
 */
function buildRoute(
  svg: SVGSVGElement,
  sheet: HTMLElement
): ScrollRoute | null {
  const nameEl = sheet.querySelector('[data-slot="name-line"]');
  const privateEl = sheet.querySelector("#private");
  const workEl = sheet.querySelector("#work");
  const freeTimeEl = sheet.querySelector("#free-time");
  const photosEl = sheet.querySelector('[aria-label="Photos"]');
  const logoEl = sheet.querySelector('[data-slot="helvety-logo"]');
  const todayEl =
    sheet.querySelector('[data-slot="today-anchor"]') ??
    [...sheet.querySelectorAll('[data-slot="today-line"]')].find(
      (el) => el.getClientRects().length > 0
    );

  if (
    !nameEl ||
    !privateEl ||
    !workEl ||
    !freeTimeEl ||
    !photosEl ||
    !logoEl ||
    !todayEl
  ) {
    return null;
  }

  const origin = svg.getBoundingClientRect();
  const snap = ([x, y]: Point): Point => [
    Math.round(x - origin.left) + 0.5,
    Math.round(y - origin.top) + 0.5,
  ];

  const isPhone = !window.matchMedia("(min-width: 48rem)").matches;
  const toEdge = (x: number) => (isPhone ? x - 1 : x);

  const name = nameEl.getBoundingClientRect();
  const priv = privateEl.getBoundingClientRect();
  const work = workEl.getBoundingClientRect();
  const freeTime = freeTimeEl.getBoundingClientRect();
  const photos = photosEl.getBoundingClientRect();
  const logo = logoEl.getBoundingClientRect();
  const today = todayEl.getBoundingClientRect();

  const nameX = name.right;
  const photosLeft = photos.left;
  const photosRight = toEdge(photos.right);
  const photosTop = isPhone ? photos.top : priv.top;
  const todayX = today.left;
  const logoLeft = logo.left;
  const logoRight = toEdge(logo.right);
  const logoBottom = logo.bottom - 1;

  // Segment 1: Name -> top-left of Photos gallery
  const toPhotoStart: Point[] = isPhone
    ? [
        [nameX, name.top],
        [nameX, priv.top],
        [photosLeft, priv.top],
        [photosLeft, photosTop],
      ]
    : [
        [nameX, name.top],
        [nameX, priv.top],
        [photosLeft, priv.top],
      ];

  // Segment 2: Weave through the gutters between the photos down to Work
  const photoWeave = buildPhotoWeave(
    photosEl,
    photosTop,
    work.top,
    photosLeft,
    photosRight
  );
  const toPhotoEnd: Point[] = [...toPhotoStart, ...photoWeave];

  // Segment 3: Across Work top -> today-line
  const toWork: Point[] = [...toPhotoEnd, [todayX, work.top]];

  // Segment 4: Down through Work today-line to the bottom of Work
  const toWorkEnd: Point[] = [...toWork, [todayX, freeTime.top]];

  // Segment 5: Across Free time top -> Helvety logo
  const toHelvetyStart: Point[] = [
    ...toWorkEnd,
    [logoLeft, freeTime.top],
    [logoLeft, logo.top],
  ];

  // Segment 6: Trace clockwise around the Helvety logo frame
  const allPoints: Point[] = [
    ...toHelvetyStart,
    [logoRight, logo.top],
    [logoRight, logoBottom],
    [logoLeft, logoBottom],
    [logoLeft, logo.top],
  ];

  const snappedAll = allPoints.map(snap);
  const total = getLength(snappedAll);

  return {
    path: `M${snappedAll.map((point) => point.join(" ")).join("L")}`,
    total,
    startLength: getLength(toPhotoStart.map(snap)),
    workStartLength: getLength(toPhotoEnd.map(snap)),
    workEndLength: getLength(toWorkEnd.map(snap)),
    helvetyStartLength: getLength(toHelvetyStart.map(snap)),
  };
}

/**
 * Scroll-reactive orange drafting trace with an organic, spicy pulsing nib:
 * - Sweeps across the Photos gallery so scrolling reveals all 8 photos
 * - Triggers the Work timeline when it arrives
 * - Wraps around the Helvety logo at the bottom, filling it from monochrome outline to color
 */
export function Signal() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const sheet = svg?.parentElement;
    const timeline = sheet?.querySelector("[data-timeline]");
    const helvety = sheet?.querySelector<HTMLElement>(
      '[data-slot="helvety-logo"]'
    );
    if (!svg || !sheet || !timeline || !helvety) return;

    const trail = svg.querySelector<SVGPathElement>('[data-target="trail"]');
    const head = svg.querySelector<SVGPathElement>('[data-target="head"]');
    const nibGroup = svg.querySelector<SVGGElement>(
      '[data-target="nib-group"]'
    );
    const nibCore = svg.querySelector<SVGCircleElement>('[data-target="nib"]');
    const ringA = svg.querySelector<SVGPathElement>('[data-target="ring-a"]');
    const ringB = svg.querySelector<SVGPathElement>('[data-target="ring-b"]');
    const sparks = [
      ...svg.querySelectorAll<SVGPathElement>('[data-target="spark"]'),
    ];
    if (!trail || !head || !nibGroup || !nibCore || !ringA || !ringB) return;

    const play = (element: Element) => {
      if (!element.hasAttribute("data-playing")) {
        element.setAttribute("data-playing", "");
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      play(timeline);
      play(helvety);
      helvety.style.setProperty("--fill", "1");
      return;
    }

    let route = buildRoute(svg, sheet);
    let current = 0;
    let target = 0;
    let rafId = 0;
    let nibVisible = false;
    let pulseTimer = 0;
    let doubleTapTimer = 0;
    let lastScrollBurst = 0;

    /** Fires a spicy organic pulse ring + randomized ink-spark flecks from the nib. */
    const fireSpicyPulse = (intensity = 1) => {
      if (!nibVisible || document.hidden) return;

      const scaleMax = (1.9 + Math.random() * 1.4) * intensity;
      const rot = (Math.random() - 0.5) * 70;
      const duration = Math.round(520 + Math.random() * 420);

      ringA.animate(
        [
          {
            opacity: 0.9,
            transform: `scale(0.55) rotate(${rot}deg)`,
          },
          {
            opacity: 0,
            transform: `scale(${scaleMax}) rotate(${rot + 24}deg)`,
          },
        ],
        { duration, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
      );

      if (Math.random() > 0.38) {
        ringB.animate(
          [
            {
              opacity: 0.65,
              transform: `scale(0.45) rotate(${-rot}deg)`,
            },
            {
              opacity: 0,
              transform: `scale(${scaleMax * 1.35}) rotate(${-rot - 35}deg)`,
            },
          ],
          {
            duration: duration + 180,
            delay: 95,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          }
        );
      }

      nibCore.animate(
        [
          { transform: "scale(1)" },
          { transform: `scale(${1.35 + Math.random() * 0.45})`, offset: 0.28 },
          { transform: "scale(0.88)", offset: 0.65 },
          { transform: "scale(1)" },
        ],
        { duration: 360, easing: "ease-out" }
      );

      const count = Math.min(
        sparks.length,
        Math.max(2, Math.round((2 + Math.random() * 2.5) * intensity))
      );
      for (let i = 0; i < count; i++) {
        const spark =
          sparks[
            (i + Math.floor(Math.random() * sparks.length)) % sparks.length
          ];
        const angle = Math.random() * Math.PI * 2;
        const dist = (10 + Math.random() * 14) * intensity;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const spin = (Math.random() - 0.5) * 160;
        const sparkDur = Math.round(320 + Math.random() * 340);

        spark.animate(
          [
            {
              opacity: 0.95,
              transform: "translate(0px, 0px) scale(0.7) rotate(0deg)",
            },
            {
              opacity: 0.85,
              transform: `translate(${dx * 0.55}px, ${dy * 0.55}px) scale(1.15) rotate(${spin * 0.5}deg)`,
              offset: 0.35,
            },
            {
              opacity: 0,
              transform: `translate(${dx}px, ${dy}px) scale(0.3) rotate(${spin}deg)`,
            },
          ],
          { duration: sparkDur, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      }
    };

    const scheduleRandomPulse = () => {
      const wait = 950 + Math.random() * 1900;
      pulseTimer = window.setTimeout(() => {
        fireSpicyPulse(0.9 + Math.random() * 0.35);
        if (Math.random() < 0.3) {
          doubleTapTimer = window.setTimeout(
            () => {
              fireSpicyPulse(0.75);
            },
            210 + Math.random() * 110
          );
        }
        scheduleRandomPulse();
      }, wait);
    };

    const applyPath = () => {
      route = buildRoute(svg, sheet);
      if (!route) return;
      trail.setAttribute("d", route.path);
      head.setAttribute("d", route.path);
    };

    const getScrollTarget = () => {
      if (!route) return 0;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 16) return route.total;
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      return route.startLength + progress * (route.total - route.startLength);
    };

    const draw = (length: number) => {
      if (!route || route.total <= 0) return;
      const clamped = Math.min(route.total, Math.max(0, length));

      // Persistent faint orange trail from 0 -> clamped
      trail.style.strokeDasharray = `${clamped} ${route.total + 100}`;
      trail.style.strokeDashoffset = "0";
      trail.style.opacity = clamped > 1 ? "0.35" : "0";

      // Bright leading orange stroke ending at clamped
      const headStart = Math.max(0, clamped - HEAD_LENGTH);
      const headLen = clamped - headStart;
      head.style.strokeDasharray = `${headLen} ${route.total + 100}`;
      head.style.strokeDashoffset = `${-headStart}`;
      head.style.opacity = headLen > 1 ? "1" : "0";

      // Moving pen-nib group at the tip
      try {
        const pt = head.getPointAtLength(clamped);
        nibGroup.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);
        nibVisible = clamped > 1;
        nibGroup.style.opacity = nibVisible ? "1" : "0";
      } catch {
        nibVisible = false;
        nibGroup.style.opacity = "0";
      }

      // 1. Scrub the Work timeline sweep directly with scroll progress
      const workSpan = Math.max(1, route.workEndLength - route.workStartLength);
      const workProgress = Math.min(
        1,
        Math.max(0, (clamped - route.workStartLength) / workSpan)
      );
      if (workProgress > 0.01) {
        play(timeline);
      }
      if (!timeline.hasAttribute("data-replaying")) {
        const sweepMs =
          Number.parseFloat(
            getComputedStyle(timeline).getPropertyValue("--sweep")
          ) || 1400;
        const targetTime = workProgress * sweepMs;
        for (const animation of timeline.getAnimations({ subtree: true })) {
          if (
            animation instanceof CSSAnimation &&
            animation.animationName.startsWith("sweep") &&
            animation.animationName !== "sweep-pulse"
          ) {
            animation.pause();
            animation.currentTime = targetTime;
          }
        }
      }

      // 2. Helvety logo scroll-driven color fill: monochrome outline -> fully filled at the bottom
      const fillStart = Math.min(route.helvetyStartLength, route.total * 0.76);
      const fillSpan = Math.max(1, route.total - fillStart);
      const helvetyFill = Math.min(
        1,
        Math.max(0, (clamped - fillStart) / fillSpan)
      );
      helvety.style.setProperty("--fill", helvetyFill.toFixed(4));
      if (helvetyFill > 0.02) {
        play(helvety);
      }
    };

    const tick = () => {
      rafId = 0;
      const diff = target - current;
      if (Math.abs(diff) < 0.75) {
        current = target;
        draw(current);
        return;
      }
      current += diff * 0.14;
      draw(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      target = getScrollTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyPath();
    const initTimer = window.setTimeout(() => {
      applyPath();
      schedule();
      scheduleRandomPulse();
    }, 350);

    const onScroll = () => {
      schedule();
      const now = performance.now();
      if (now - lastScrollBurst > 240) {
        lastScrollBurst = now;
        fireSpicyPulse(1.15);
      }
    };

    const onResize = () => {
      applyPath();
      target = getScrollTarget();
      current = target;
      draw(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      applyPath();
      schedule();
    });
    resizeObserver.observe(sheet);

    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(pulseTimer);
      window.clearTimeout(doubleTapTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-slot="signal"
      className="pointer-events-none absolute inset-0 z-3 size-full overflow-visible"
    >
      <path
        data-target="trail"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.25"
        shapeRendering="crispEdges"
        style={{ opacity: 0 }}
      />
      <path
        data-target="head"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        shapeRendering="crispEdges"
        style={{ opacity: 0 }}
      />

      {/* Spicy pulsing pen-nib tip with hand-drawn rings & ink sparks */}
      <g data-target="nib-group" style={{ opacity: 0 }}>
        {/* Slightly imperfect hand-drawn pulse ring A */}
        <path
          data-target="ring-a"
          d="M-5.5 -0.6 C-5.8 -4.2 -1.8 -6.2 1.6 -5.4 C5.2 -4.6 6.4 -1.0 5.4 2.2 C4.4 5.4 0.4 6.2 -2.8 4.8 C-5.0 3.8 -5.2 1.4 -5.5 -0.6 Z"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.15"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        {/* Secondary echo ring B */}
        <path
          data-target="ring-b"
          d="M-4.6 0.4 C-4.2 -3.4 -0.6 -5.0 2.6 -4.0 C5.4 -3.1 5.6 1.2 3.8 3.8 C2.0 6.0 -2.4 5.4 -4.0 2.8 Z"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="0.85"
          strokeDasharray="3 2.5"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        {/* Pool of tiny hand-sketched ink sparks */}
        {SPARK_SHAPES.map((d, index) => (
          <path
            key={index}
            data-target="spark"
            d={d}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.25"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        ))}
        {/* Core orange pen nib */}
        <circle data-target="nib" r="3.2" fill="var(--accent)" />
      </g>
    </svg>
  );
}
