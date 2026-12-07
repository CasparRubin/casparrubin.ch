"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";
import Autoplay from "embla-carousel-autoplay";

import photo1 from "@/public/caspar/casparCamilleRubin_1200x1600px_1.webp";
import photo2 from "@/public/caspar/casparCamilleRubin_1200x1600px_2.webp";
import photo3 from "@/public/caspar/casparCamilleRubin_1200x1600px_3.webp";
import photo4 from "@/public/caspar/casparCamilleRubin_1200x1600px_4.webp";
import photo5 from "@/public/caspar/casparCamilleRubin_1200x1600px_5.webp";
import photo6 from "@/public/caspar/casparCamilleRubin_1200x1600px_6.webp";
import photo7 from "@/public/caspar/casparCamilleRubin_1200x1600px_7.webp";
import photo8 from "@/public/caspar/casparCamilleRubin_1200x1600px_8.webp";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const images: StaticImageData[] = [
  photo1,
  photo2,
  photo3,
  photo4,
  photo5,
  photo6,
  photo7,
  photo8,
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function subscribe() {
  return () => {};
}

let clientSlides: StaticImageData[] | null = null;

function getClientSlides() {
  if (!clientSlides) {
    clientSlides = [photo1, ...shuffle(images.slice(1))];
  }
  return clientSlides;
}

export function ProfileCarousel() {
  const slides = useSyncExternalStore(subscribe, getClientSlides, () => images);
  const [autoplay] = useState(() =>
    Autoplay({ delay: 4000, stopOnInteraction: false })
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncAutoplay = () => {
      if (media.matches) {
        autoplay.stop();
      } else {
        autoplay.play();
      }
    };

    // Embla registers plugins asynchronously; wait until after mount.
    const timer = window.setTimeout(syncAutoplay, 0);
    media.addEventListener("change", syncAutoplay);
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener("change", syncAutoplay);
    };
  }, [autoplay]);

  return (
    <Carousel
      opts={{ loop: true }}
      plugins={[autoplay]}
      className="group/carousel overflow-hidden rounded-2xl border border-border/70 bg-muted/40 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-black/5 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] dark:ring-white/5"
      aria-label="Profile photos"
    >
      <CarouselContent className="-ml-0">
        {slides.map((image, index) => (
          <CarouselItem key={image.src} className="relative pl-0">
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              <Image
                src={image}
                alt={index === 0 ? "Caspar Camille Rubin" : ""}
                fill
                sizes="(max-width: 1024px) 320px, 380px"
                priority={index === 0}
                placeholder="blur"
                className="object-cover saturate-[.92] contrast-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 via-black/15 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-1">
                  {slides.map((slide, dotIndex) => (
                    <span
                      key={slide.src}
                      className={
                        dotIndex === index
                          ? "h-1 w-4 rounded-full bg-white transition-all"
                          : "h-1 w-1 rounded-full bg-white/45 transition-all"
                      }
                    />
                  ))}
                </div>
                <span className="rounded-full bg-black/35 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white/90 backdrop-blur-md">
                  <span className="sr-only">Image </span>
                  {index + 1} / {slides.length}
                </span>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-3 top-1/2 z-10 size-8 -translate-y-1/2 rounded-full border-white/15 bg-black/35 text-white/90 opacity-75 backdrop-blur-md transition-all hover:bg-black/55 hover:text-white group-hover/carousel:opacity-100 focus-visible:opacity-100 dark:border-white/15 dark:bg-black/45 dark:hover:bg-black/65" />
      <CarouselNext className="right-3 top-1/2 z-10 size-8 -translate-y-1/2 rounded-full border-white/15 bg-black/35 text-white/90 opacity-75 backdrop-blur-md transition-all hover:bg-black/55 hover:text-white group-hover/carousel:opacity-100 focus-visible:opacity-100 dark:border-white/15 dark:bg-black/45 dark:hover:bg-black/65" />
    </Carousel>
  );
}
