"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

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

export function Photos({ className }: { className: string }) {
  const [index, setIndex] = useState(0);
  const { image, alt } = PHOTOS[index];

  const goTo = (step: number) =>
    setIndex((i) => (i + step + PHOTOS.length) % PHOTOS.length);

  return (
    <section aria-label="Photos" className={`flex flex-col ${className}`}>
      <Image
        key={index}
        src={image}
        alt={alt}
        sizes="(max-width: 767px) 100vw, 21rem"
        quality={90}
        priority={index === 0}
        className="aspect-3/4 w-full grow object-cover"
      />
      <div className="rule-t md:[--over-start:1.5rem] flex items-center pl-(--pad) text-xs text-muted">
        <span className="mr-auto" aria-live="polite">
          <span className="sr-only">Photo </span>
          {index + 1} / {PHOTOS.length}
          <span className="ml-4">
            {image.width}x{image.height}
          </span>
        </span>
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
