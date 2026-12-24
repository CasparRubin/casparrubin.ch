import { CURRENT_LOGO, PAST_LOGOS, type Logo } from "@/lib/site";

/** The file is used as a mask, so that the logo takes the background colour. */
function LogoMark({
  logo: { src, width, height },
  className,
}: {
  logo: Logo;
  className: string;
}) {
  return (
    <span
      className={`shrink-0 ${className}`}
      style={{
        width,
        height,
        mask: `url(${src}) center / contain no-repeat`,
      }}
    />
  );
}

/**
 * Titles and logos of the current and the past employers. The current logo
 * stands still and bright, in line with the dates of the timeline below. Next to
 * it, the past ones move by on an endless, muted strip that fades out at both
 * edges. Two identical halves move by exactly one half, so the loop is seamless
 * as long as one half is at least as wide as the visible strip. Pauses on hover
 * and stands still for visitors who prefer reduced motion. Hidden from screen
 * readers, which get the same from the timeline. Small screens show the past
 * employers below the current one, hence the `order` classes.
 */
export function LogoCarousel() {
  return (
    <div
      aria-hidden="true"
      className="grid items-center gap-y-4 sm:grid-cols-[7rem_1fr] sm:gap-x-16 sm:gap-y-5"
    >
      <p className="text-sm font-medium">Current</p>
      <p className="order-1 mt-6 text-sm font-medium text-muted-foreground sm:order-none sm:mt-0">
        Past employers
      </p>
      <LogoMark logo={CURRENT_LOGO} className="bg-foreground" />
      <div className="order-1 min-w-0 overflow-hidden mask-x-from-85% sm:order-none motion-reduce:mask-none">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none">
          {[0, 1].map((half) => (
            <div
              key={half}
              className="flex shrink-0 items-center gap-16 pr-16 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-x-10 motion-reduce:gap-y-6 motion-reduce:pr-0 motion-reduce:last:hidden"
            >
              {PAST_LOGOS.map((logo) => (
                <LogoMark
                  key={logo.src}
                  logo={logo}
                  className="bg-muted-foreground"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
