import type { ReactNode } from "react";

/**
 * Shared SVG pattern and texture definitions for the drafting sheet.
 * Every stroke uses subtle hand-drawn wobble, slight pen lifts, and varied
 * weight so surfaces read like fineliner ink on paper.
 */
export function SketchDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
    >
      <defs>
        {/* Hand-sketched topographic contour / ridge lines for Home & family */}
        <pattern
          id="sketch-contours"
          width="140"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-8 14 C22 4 46 24 78 13 C106 3 124 19 148 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.3"
          />
          <path
            d="M-6 27 C28 17 52 38 84 26 C112 16 128 31 146 27"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.22"
          />
          <path
            d="M-10 42 C18 33 44 51 74 41 M84 39 C108 32 126 46 150 42"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.28"
          />
          <path
            d="M-4 55 C26 47 56 62 92 53 C114 48 130 58 146 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.18"
          />
          {/* Tiny hand-inked elevation tick marks */}
          <path
            d="M42 15 L44 19 M96 37 L98 41 M18 45 L17 49"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeLinecap="round"
            opacity="0.24"
          />
        </pattern>

        {/* Expressive architectural pen hatching for Work */}
        <pattern
          id="sketch-hatch"
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-4 13 Q6 3 15 -4"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.26"
          />
          <path
            d="M-3 29 Q12 14 29 -3"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.2"
          />
          <path
            d="M-2 45 Q20 23 45 -2"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.28"
          />
          <path
            d="M12 51 Q29 34 51 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeLinecap="round"
            opacity="0.18"
          />
          <path
            d="M28 52 Q39 41 52 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeLinecap="round"
            opacity="0.24"
          />
          {/* Light counter-hatching strokes */}
          <path
            d="M6 8 Q14 16 21 23 M11 6 Q18 13 24 19"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.12"
          />
          <path
            d="M25 27 Q33 35 41 43"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.55"
            strokeLinecap="round"
            opacity="0.11"
          />
        </pattern>

        {/* Loose hand-stippled sketchbook dots + ink crosshairs for Free time */}
        <pattern
          id="sketch-dots"
          width="52"
          height="52"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="7.4"
            cy="8.1"
            r="1.1"
            fill="currentColor"
            opacity="0.34"
          />
          <circle
            cx="21.2"
            cy="6.6"
            r="0.8"
            fill="currentColor"
            opacity="0.22"
          />
          <circle
            cx="34.8"
            cy="8.9"
            r="1.0"
            fill="currentColor"
            opacity="0.3"
          />
          <circle
            cx="46.4"
            cy="7.2"
            r="0.85"
            fill="currentColor"
            opacity="0.24"
          />

          <circle
            cx="8.1"
            cy="21.6"
            r="0.85"
            fill="currentColor"
            opacity="0.24"
          />
          {/* Tiny hand-drawn crosshair */}
          <path
            d="M18.2 21.3 L24.2 20.7 M21.4 18.1 L20.9 24.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeLinecap="round"
            opacity="0.36"
          />
          <circle
            cx="35.6"
            cy="20.8"
            r="0.95"
            fill="currentColor"
            opacity="0.26"
          />
          <circle
            cx="45.8"
            cy="22.1"
            r="0.75"
            fill="currentColor"
            opacity="0.2"
          />

          <circle
            cx="6.8"
            cy="34.2"
            r="0.95"
            fill="currentColor"
            opacity="0.28"
          />
          <circle
            cx="20.4"
            cy="35.1"
            r="0.8"
            fill="currentColor"
            opacity="0.22"
          />
          <circle
            cx="34.1"
            cy="33.8"
            r="1.15"
            fill="currentColor"
            opacity="0.32"
          />
          <circle
            cx="46.9"
            cy="34.6"
            r="0.85"
            fill="currentColor"
            opacity="0.24"
          />

          <circle
            cx="7.6"
            cy="46.4"
            r="0.8"
            fill="currentColor"
            opacity="0.22"
          />
          <circle
            cx="21.5"
            cy="45.8"
            r="0.9"
            fill="currentColor"
            opacity="0.26"
          />
          <circle
            cx="33.6"
            cy="46.8"
            r="0.8"
            fill="currentColor"
            opacity="0.2"
          />
          {/* Hand-drawn tiny open pencil loop */}
          <path
            d="M44.2 46.1 C43.8 44.0 47.4 43.7 47.9 45.9 C48.3 47.9 44.6 48.2 44.2 46.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.32"
          />
        </pattern>

        {/* Expressive hand-inked diagonal shading for timeline bars */}
        <pattern
          id="sketch-bar-hatch"
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-1.5 7.2 Q2.4 3.2 7.2 -1.5 M1.8 12.5 Q6.8 7.5 12.5 1.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </pattern>

        {/* Loose hand-penciled drafting graph for the header backdrop */}
        <pattern
          id="sketch-graph"
          width="96"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 16.4 Q48 15.6 96 16.3 M0 48.2 Q44 49.0 96 48.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="6 4 14 5"
            opacity="0.16"
          />
          <path
            d="M24.3 0 Q23.7 32 24.4 64 M72.1 0 Q72.7 30 71.9 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="10 5 4 6"
            opacity="0.14"
          />
          {/* Subtle hand-inked registration ticks at intersections */}
          <path
            d="M22.2 16.3 L26.4 16.2 M24.3 14.2 L24.2 18.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.26"
          />
          <path
            d="M70.0 48.2 L74.2 48.1 M72.1 46.1 L72.0 50.3"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.24"
          />
        </pattern>

        {/* Subtle tactile drafting paper noise */}
        <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Hand-sketched header band for a section with organic SVG pattern fill,
 * handwritten index, title, and wobbly bottom ink rule.
 */
export function SectionHeader({
  id,
  index,
  title,
  pattern,
}: {
  id: string;
  index: string;
  title: string;
  pattern: "contours" | "hatch" | "dots";
}) {
  return (
    <div className="relative overflow-hidden px-5 pt-5 pb-4 lg:px-7">
      {/* Hand-drawn SVG texture that fades softly from right to left */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-foreground [mask-image:linear-gradient(to_left,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.45)_50%,transparent_90%)]"
      >
        <rect width="100%" height="100%" fill={`url(#sketch-${pattern})`} />
      </svg>

      {/* Hand-drawn double-pass bottom ink line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 6"
        preserveAspectRatio="none"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-1.5 w-full text-line"
      >
        <path
          d="M0 3.2 Q90 1.4 198 3.6 T400 2.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.15"
          opacity="0.78"
        />
        <path
          d="M12 4.6 Q140 3.4 265 4.9 T392 3.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.6"
          opacity="0.35"
        />
      </svg>

      <div className="relative flex items-baseline gap-2.5">
        <span className="font-sketch text-lg leading-none text-accent">
          {index}
        </span>
        <h2
          id={`${id}-title`}
          className="text-base leading-6 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

/** Organic hand-drawn pen underline beneath a focal word or phrase. */
export function SketchUnderline({
  children,
  accent = false,
}: {
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <span className="relative inline-block">
      <span className="relative z-1">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 10"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute -bottom-1 left-0 h-2 w-full overflow-visible ${accent ? "text-accent/75" : "text-line"}`}
      >
        <path
          d="M1 6.8 Q34 2.2 68 5.9 T119 3.9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        <path
          d="M4 8.5 Q48 5.0 92 7.5 T117 6.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    </span>
  );
}

/** Hand-drawn imperfect rectangle overlay (like a fineliner box with slight overshoots). */
export function SketchFrame({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute -inset-0.5 z-2 size-[calc(100%+4px)] overflow-visible ${className}`}
    >
      <path
        d="M-1.5 1.8 Q35 0.6 70 1.6 T101.5 1.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      <path
        d="M98.8 -1.2 Q99.6 42 98.5 76 T99.2 101.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      <path
        d="M101.2 98.7 Q62 99.6 28 98.4 T-1.5 99.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      <path
        d="M1.2 101.4 Q0.5 58 1.6 24 T0.9 -1.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Subtle hand-drawn registration corner marks for framing photos or sheets. */
export function SketchCorners({ className = "" }: { className?: string }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`pointer-events-none absolute -top-2 -left-2 z-2 size-4 text-line ${className}`}
      >
        <path
          d="M1.2 14.2 L1.6 1.8 L14.1 1.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`pointer-events-none absolute -top-2 -right-2 z-2 size-4 text-line ${className}`}
      >
        <path
          d="M1.8 1.4 L14.4 1.8 L14.7 14.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`pointer-events-none absolute -bottom-2 -left-2 z-2 size-4 text-line ${className}`}
      >
        <path
          d="M1.4 1.8 L1.7 14.5 L14.3 14.7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`pointer-events-none absolute -right-2 -bottom-2 z-2 size-4 text-line ${className}`}
      >
        <path
          d="M14.6 1.8 L14.3 14.5 L1.6 14.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}
