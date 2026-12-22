/**
 * The refresh follows the first drawing after a while: the signal takes the
 * same way again, to today in the timeline and to the logo of Helvety. The logo
 * is drawn again and the photos change, everything else stays as it is.
 */

/** Marks the animations, so that they can be found and removed. */
export const REFRESH_ID = "refresh";

const ACCENT = "var(--accent)";

function animate(
  element: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
) {
  return element.animate(keyframes, { id: REFRESH_ID, ...options }).finished;
}

/** The line runs over the name, with a short trail of colored letters. */
export function refreshName(sheet: Element) {
  const line = sheet.querySelector('[data-slot="name-line"]')!;
  const trail = sheet.querySelector('[data-slot="name-trail"]')!;
  const options = { duration: 1400, easing: "cubic-bezier(0.5, 0, 0.15, 1)" };
  // The trail is 20% wide and ends at the line. It fades while the line moves on.
  const total = 1900;
  const arrival = options.duration / total;
  animate(
    trail,
    [
      { opacity: 1, maskPosition: "-25% 0", easing: options.easing },
      { opacity: 1, maskPosition: "100% 0", offset: arrival },
      { opacity: 0, maskPosition: "100% 0" },
    ],
    { duration: total }
  ).catch(() => {});
  return animate(
    line,
    [
      { opacity: 1, transform: "translateX(-100%)" },
      { opacity: 1, transform: "none" },
    ],
    options
  );
}

/** A ripple through the facts while the signal passes next to them. */
export function refreshFacts(sheet: Element) {
  const facts = [...sheet.querySelectorAll('[data-slot="fact"]')];
  return Promise.all(
    facts.map((fact, index) =>
      animate(fact, [{}, { color: ACCENT }, {}], {
        duration: 900,
        delay: index * 90,
        easing: "ease-in-out",
      })
    )
  );
}

/** Tells the photos that the signal went by, see components/photos.tsx. */
export const PHOTOS_EVENT = "refresh-photos";
/** Tells the photos the orange trace's 0..1 progress across the gallery. */
export const PHOTOS_SCROLL_EVENT = "scroll-photos";

export function refreshPhotos(sheet: Element) {
  sheet
    .querySelector('[aria-label="Photos"]')!
    .dispatchEvent(new Event(PHOTOS_EVENT));
}

const HIDDEN_LEFT = "inset(0 0 0 100%)";
const HIDDEN_RIGHT = "inset(0 100% 0 0)";
const SHOWN = "inset(0)";

function getFill(logo: Element) {
  return logo.querySelector(".logo-fill")!;
}

/** Wipes the red off, which leaves the line drawing below it. */
export function clearLogo(logo: Element) {
  return animate(
    getFill(logo),
    [{ clipPath: SHOWN }, { clipPath: HIDDEN_LEFT }],
    { duration: 600, easing: "ease-in-out", fill: "forwards" }
  );
}

/** Fills the logo in again, the same way as the first time. */
export function fillLogo(logo: Element) {
  return animate(
    getFill(logo),
    [{ clipPath: HIDDEN_RIGHT }, { clipPath: SHOWN }],
    {
      duration: 1100,
      easing: "cubic-bezier(0.5, 0, 0.15, 1)",
      fill: "forwards",
    }
  );
}

export function cancelRefresh(root: Element) {
  for (const animation of root.getAnimations({ subtree: true })) {
    if (animation.id === REFRESH_ID) animation.cancel();
  }
}
