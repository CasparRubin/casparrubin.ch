"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, Shuffle, X } from "lucide-react";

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

// On desktop the 3:4 photo covers a full-height column, so its rendered width can
// come from the viewport height instead of the column width.
const PHOTO_SIZES = "(max-width: 1023px) 100vw, max(42vw, 75vh)";

const CONTROL_CLASS =
  "flex cursor-pointer items-center gap-2 px-4 font-medium transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary sm:px-5";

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
      className="flex h-full flex-col [&_[data-slot=carousel-content]]:min-h-0 [&_[data-slot=carousel-content]]:flex-1"
      aria-label="Profile photos"
    >
      <CarouselContent className="-ml-0 h-full">
        {slides.map((image, index) => {
          const showSlices =
            session !== null && !session.solved && index === activeIndex;

          return (
            <CarouselItem key={image.src} className="relative pl-0">
              <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-square lg:aspect-auto lg:h-full">
                <Image
                  src={image}
                  alt={index === 0 ? "Caspar Camille Rubin" : ""}
                  fill
                  sizes={PHOTO_SIZES}
                  quality={90}
                  priority={index === 0}
                  placeholder="blur"
                  className="photo-tone object-cover"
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
                          className="group/slice relative flex-1 cursor-pointer overflow-hidden border-b border-white/60 text-left last:border-b-0 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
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
                              sizes={PHOTO_SIZES}
                              quality={90}
                              className="photo-tone object-cover"
                            />
                          </div>

                          <div
                            aria-hidden="true"
                            className={
                              isSelected
                                ? "pointer-events-none absolute inset-0 bg-primary/30 ring-4 ring-inset ring-primary transition-colors"
                                : "pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover/slice:bg-white/10"
                            }
                          />

                          <span
                            aria-hidden="true"
                            className={
                              isInPlace
                                ? "pointer-events-none absolute bottom-0 left-0 flex size-8 items-center justify-center bg-primary text-sm font-medium text-primary-foreground tabular-nums"
                                : "pointer-events-none absolute bottom-0 left-0 flex size-8 items-center justify-center bg-background text-sm font-medium text-foreground tabular-nums"
                            }
                          >
                            {pieceIndex + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>

      <div
        aria-hidden="true"
        className="photo-grain pointer-events-none absolute inset-0"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col"
      >
        {Array.from({ length: SLICE_COUNT }, (_, index) => (
          <span
            key={index}
            className="photo-shutter flex-1 bg-background"
            style={{ animationDelay: `${index * 90}ms` }}
          />
        ))}
      </div>

      <div className="relative shrink-0 border-b border-border bg-background lg:border-b-0">
        <div aria-hidden="true" className="flex h-1 bg-border">
          {slides.map((slide, index) => (
            <span
              key={slide.src}
              className={
                index === activeIndex
                  ? "flex-1 bg-primary"
                  : "flex-1 bg-transparent"
              }
            />
          ))}
        </div>

        <div
          className="flex h-14 items-stretch text-[15px] tabular-nums"
          data-slot="photo-sort-controls"
        >
          <CarouselPrevious
            variant="ghost"
            className="static h-full w-14 translate-y-0"
          />
          <CarouselNext
            variant="ghost"
            className="static h-full w-14 translate-y-0"
          />

          <span className="flex min-w-0 flex-1 items-center px-3 text-muted-foreground">
            {session === null ? (
              <span>
                <span className="sr-only">Image </span>
                {activeIndex + 1} / {slides.length}
              </span>
            ) : session.solved ? (
              <span className="text-foreground" role="status">
                Sorted in {session.swaps}
                {session.swaps <= session.minSwaps
                  ? ", perfect"
                  : `, best is ${session.minSwaps}`}
              </span>
            ) : (
              <span>
                Swaps {session.swaps}, best is {session.minSwaps}
              </span>
            )}
          </span>

          {session === null ? (
            <button
              type="button"
              onClick={handleStartSort}
              aria-label="Scramble photo slices to sort"
              className={CONTROL_CLASS}
            >
              <Shuffle className="size-4" aria-hidden="true" />
              Scramble
            </button>
          ) : (
            <>
              {session.solved && (
                <button
                  type="button"
                  onClick={handleNextScrambled}
                  className={CONTROL_CLASS}
                >
                  Next
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleExitSort}
                aria-label="Exit photo sort"
                className={CONTROL_CLASS}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </Carousel>
  );
}
