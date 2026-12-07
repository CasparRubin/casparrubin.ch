"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, Check, Shuffle, X } from "lucide-react";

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
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  SLICE_COUNT,
  countMinSwaps,
  createScrambledOrder,
  isSorted,
  swapSlices,
} from "@/lib/photo-sort";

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

interface SortSession {
  order: number[];
  minSwaps: number;
  swaps: number;
  selectedSlot: number | null;
  solved: boolean;
}

function createSession(): SortSession {
  const order = createScrambledOrder(SLICE_COUNT, { minSwaps: 2 });
  return {
    order,
    minSwaps: countMinSwaps(order),
    swaps: 0,
    selectedSlot: null,
    solved: false,
  };
}

export function ProfileCarousel() {
  const slides = useSyncExternalStore(subscribe, getClientSlides, () => images);
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [session, setSession] = useState<SortSession | null>(null);
  const [autoplay] = useState(() =>
    Autoplay({ delay: 4000, stopOnInteraction: false })
  );

  const isSortMode = session !== null;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncAutoplay = () => {
      if (media.matches || isSortMode) {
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
  }, [autoplay, isSortMode]);

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setActiveIndex(api.selectedScrollSnap());
      setSession((prev) => (prev ? createSession() : null));
    };

    api.on("select", handleSelect);
    api.on("reInit", handleSelect);
    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  const handleStartSort = () => {
    autoplay.stop();
    setSession(createSession());
  };

  const handleExitSort = () => {
    setSession(null);
  };

  const handleNextScrambled = () => {
    setSession(createSession());
    api?.scrollNext();
  };

  const handleSliceClick = (slotIndex: number) => {
    setSession((prev) => {
      if (!prev || prev.solved) return prev;
      if (prev.selectedSlot === null) {
        return { ...prev, selectedSlot: slotIndex };
      }
      if (prev.selectedSlot === slotIndex) {
        return { ...prev, selectedSlot: null };
      }

      const nextOrder = swapSlices(prev.order, prev.selectedSlot, slotIndex);
      const nextSwaps = prev.swaps + 1;
      const solved = isSorted(nextOrder);
      return {
        ...prev,
        order: nextOrder,
        swaps: nextSwaps,
        selectedSlot: null,
        solved,
      };
    });
  };

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      plugins={[autoplay]}
      className="group/carousel overflow-hidden rounded-2xl border border-border/70 bg-muted/40 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-black/5 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] dark:ring-white/5"
      aria-label="Profile photos"
    >
      <CarouselContent className="-ml-0">
        {slides.map((image, index) => {
          const showSlices =
            session !== null && !session.solved && index === activeIndex;

          return (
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

                {showSlices && (
                  <div
                    className="absolute inset-0 z-10 flex flex-col"
                    role="group"
                    aria-label="Scrambled photo slices"
                    data-slot="photo-slices"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    {session.order.map((pieceIndex, slotIndex) => {
                      const isSelected = session.selectedSlot === slotIndex;
                      const isInPlace = pieceIndex === slotIndex;

                      return (
                        <button
                          key={slotIndex}
                          type="button"
                          onClick={() => handleSliceClick(slotIndex)}
                          aria-pressed={isSelected}
                          aria-label={`Slice ${slotIndex + 1}, piece ${pieceIndex + 1}${isSelected ? ", selected" : ""}`}
                          className="group/slice relative flex-1 cursor-pointer overflow-hidden border-b border-white/25 text-left last:border-b-0 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                        >
                          <div
                            className="pointer-events-none absolute inset-x-0"
                            style={{
                              height: `${SLICE_COUNT * 100}%`,
                              top: `-${pieceIndex * 100}%`,
                            }}
                          >
                            <Image
                              src={image}
                              alt=""
                              fill
                              sizes="(max-width: 1024px) 320px, 380px"
                              className="object-cover saturate-[.92] contrast-[1.03]"
                            />
                          </div>

                          <div
                            aria-hidden="true"
                            className={
                              isSelected
                                ? "pointer-events-none absolute inset-0 bg-primary/20 ring-2 ring-inset ring-primary transition-colors"
                                : "pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover/slice:bg-white/10"
                            }
                          />

                          <span
                            aria-hidden="true"
                            className={
                              isSelected
                                ? "pointer-events-none absolute right-3 bottom-2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-primary-foreground shadow-xs"
                                : isInPlace
                                  ? "pointer-events-none absolute right-3 bottom-2 rounded-full bg-black/35 px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-emerald-300 backdrop-blur-md"
                                  : "pointer-events-none absolute right-3 bottom-2 rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-white/90 backdrop-blur-md"
                            }
                          >
                            [{pieceIndex}]
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {!showSlices && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-black/50 via-black/15 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-between gap-3"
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
                  </>
                )}
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>

      <div
        className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2"
        data-slot="photo-sort-controls"
      >
        {session ? (
          <>
            <span className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-white/95 backdrop-blur-md">
              {session.solved ? (
                <>
                  <Check
                    className="size-3 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>
                    {session.swaps <= session.minSwaps
                      ? `Optimal · ${session.swaps} swaps`
                      : `Sorted · ${session.swaps} / min ${session.minSwaps}`}
                  </span>
                </>
              ) : (
                <span>
                  Swaps {session.swaps} · min {session.minSwaps}
                </span>
              )}
            </span>

            <div className="pointer-events-auto flex items-center gap-1.5">
              {session.solved && (
                <button
                  type="button"
                  onClick={handleNextScrambled}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-primary px-2.5 font-mono text-[11px] font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>Next</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleExitSort}
                aria-label="Exit photo sort"
                className="inline-flex size-7 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/90 backdrop-blur-md transition-colors hover:bg-black/65 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className="ml-auto pointer-events-auto">
            <button
              type="button"
              onClick={handleStartSort}
              aria-label="Scramble photo slices to sort"
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 font-mono text-[11px] font-medium text-white/90 opacity-85 backdrop-blur-md transition-all hover:bg-black/55 hover:text-white group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Shuffle className="size-3" aria-hidden="true" />
              <span>Sort</span>
            </button>
          </div>
        )}
      </div>

      <CarouselPrevious className="left-3 top-1/2 z-20 size-8 -translate-y-1/2 rounded-full border-white/15 bg-black/35 text-white/90 opacity-75 backdrop-blur-md transition-all hover:bg-black/55 hover:text-white group-hover/carousel:opacity-100 focus-visible:opacity-100 dark:border-white/15 dark:bg-black/45 dark:hover:bg-black/65" />
      <CarouselNext className="right-3 top-1/2 z-20 size-8 -translate-y-1/2 rounded-full border-white/15 bg-black/35 text-white/90 opacity-75 backdrop-blur-md transition-all hover:bg-black/55 hover:text-white group-hover/carousel:opacity-100 focus-visible:opacity-100 dark:border-white/15 dark:bg-black/45 dark:hover:bg-black/65" />
    </Carousel>
  );
}
