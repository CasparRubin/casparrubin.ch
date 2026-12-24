import { LOGOS } from "@/lib/site";

/**
 * Company logos on an endless, slowly moving strip that fades out at both
 * edges. Two identical halves move by exactly one half, so the loop is seamless
 * as long as one half is at least as wide as the page column. Pauses on hover
 * and stands still for visitors who prefer reduced motion. Decorative, so it is
 * hidden from screen readers.
 */
export function LogoCarousel() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden mask-x-from-85% motion-reduce:mask-none"
    >
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none">
        {[0, 1].map((half) => (
          <div
            key={half}
            className="flex shrink-0 items-center gap-16 pr-16 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-x-10 motion-reduce:gap-y-6 motion-reduce:pr-0 motion-reduce:last:hidden"
          >
            {LOGOS.map(({ src, width, height }) => (
              <span
                key={src}
                // Used as a mask, so every logo has the same theme colour.
                className="shrink-0 bg-muted-foreground"
                style={{
                  width,
                  height,
                  mask: `url(${src}) center / contain no-repeat`,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
