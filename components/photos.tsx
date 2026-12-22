"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { PHOTOS_EVENT } from "@/lib/refresh";
import photo1 from "@/public/caspar/casparCamilleRubin_1200x1600px_1.webp";
import photo2 from "@/public/caspar/casparCamilleRubin_1200x1600px_2.webp";
import photo3 from "@/public/caspar/casparCamilleRubin_1200x1600px_3.webp";
import photo4 from "@/public/caspar/casparCamilleRubin_1200x1600px_4.webp";
import photo5 from "@/public/caspar/casparCamilleRubin_1200x1600px_5.webp";
import photo6 from "@/public/caspar/casparCamilleRubin_1200x1600px_6.webp";
import photo7 from "@/public/caspar/casparCamilleRubin_1200x1600px_7.webp";
import photo8 from "@/public/caspar/casparCamilleRubin_1200x1600px_8.webp";

const PHOTOS = [
  {
    image: photo4,
    alt: "Caspar Camille Rubin looking up under snowy branches",
  },
  { image: photo1, alt: "Caspar hiking below a snowy mountain" },
  { image: photo5, alt: "Caspar walking a dog along a canal" },
  { image: photo8, alt: "Caspar and a small child on a wooden sled" },
  { image: photo3, alt: "Caspar at a desk with two monitors" },
  { image: photo6, alt: "Caspar on a beach under a purple evening sky" },
  { image: photo2, alt: "Caspar lying down with a dog on one arm" },
  { image: photo7, alt: "Caspar holding a small child's hand beside a cow" },
];

const BUTTON_CLASS =
  "flex h-11 w-11 md:w-[calc(1.5*var(--cell))] lg:w-(--cell) items-center justify-center rule-l pen-fine [--over-start:0.5rem] -outline-offset-2 hover:bg-foreground hover:text-background";

/** One photo, three next to each other on wide screens and four on the widest. */
const SLOT_CLASSES = [
  "flex",
  "rule-l hidden wide:flex",
  "rule-l hidden wide:flex",
  "rule-l hidden min-[120rem]:flex",
];

/** Time between the photos next to each other. */
const WIPE_DELAY = 180;

export function Photos({ className }: { className: string }) {
  const ref = useRef<HTMLElement>(null);
  // The previous photos stay below the new ones while these are wiped in.
  const [{ index, previous }, setPhotos] = useState<{
    index: number;
    previous?: number;
  }>({ index: 0 });
  // Whoever uses the buttons is in charge from then on.
  const isManual = useRef(false);
  const visible = SLOT_CLASSES.map((_, slot) => (index + slot) % PHOTOS.length);

  const goTo = (step: number) => {
    isManual.current = true;
    setPhotos(({ index }) => ({
      index: (index + step + PHOTOS.length) % PHOTOS.length,
    }));
  };

  // Changes all photos when the signal comes by, but not while in use.
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const next = () => {
      const { top, bottom } = section.getBoundingClientRect();
      const isInView = bottom > 0 && top < window.innerHeight;
      if (
        isManual.current ||
        !isInView ||
        section.matches(":hover, :focus-within")
      ) {
        return;
      }
      const step = [...section.querySelectorAll('[data-slot="photo"]')].filter(
        (photo) => photo.getClientRects().length > 0
      ).length;
      setPhotos(({ index }) => ({
        index: (index + step) % PHOTOS.length,
        previous: index,
      }));
    };
    section.addEventListener(PHOTOS_EVENT, next);
    return () => section.removeEventListener(PHOTOS_EVENT, next);
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Photos"
      className={`relative grid wide:grid-cols-3 min-[120rem]:grid-cols-4 ${className}`}
    >
      {visible.map((photo, slot) => {
        const { image } = PHOTOS[photo];
        const isWipe = previous !== undefined;
        const layers = isWipe
          ? [(previous + slot) % PHOTOS.length, photo]
          : [photo];
        return (
          <div
            key={slot}
            data-slot="photo"
            className={`flex-col ${SLOT_CLASSES[slot]}`}
          >
            <div className="relative aspect-3/4 w-full grow overflow-hidden">
              {layers.map((layer) => (
                <div
                  key={layer}
                  aria-hidden={layer !== photo}
                  className={`absolute inset-0 ${isWipe && layer === photo ? "photo-wipe" : ""}`}
                  style={
                    { "--delay": `${slot * WIPE_DELAY}ms` } as CSSProperties
                  }
                >
                  <Image
                    src={PHOTOS[layer].image}
                    alt={PHOTOS[layer].alt}
                    sizes="(max-width: 767px) 100vw, 21rem"
                    quality={90}
                    priority={layer === 0}
                    onLoad={({ currentTarget }) =>
                      currentTarget.parentElement?.setAttribute(
                        "data-loaded",
                        ""
                      )
                    }
                    className="size-full object-cover"
                  />
                </div>
              ))}
            </div>
            <p
              aria-live={slot === 0 && !isWipe ? "polite" : undefined}
              className="rule-t flex h-11 items-center px-(--pad) text-xs text-muted md:[--over-start:1.5rem]"
            >
              <span className="sr-only">Photo </span>
              {photo + 1} / {PHOTOS.length}
              <span className="ml-4">
                {image.width}x{image.height}
              </span>
            </p>
          </div>
        );
      })}
      {/* In the caption of the last photo. */}
      <div className="absolute right-0 bottom-0 z-1 flex text-muted">
        <button
          type="button"
          onClick={() => goTo(-1)}
          aria-label="Previous photo"
          className={BUTTON_CLASS}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => goTo(1)}
          aria-label="Next photo"
          className={BUTTON_CLASS}
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
