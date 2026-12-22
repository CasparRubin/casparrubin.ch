"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import Image, { getImageProps, type StaticImageData } from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Palette,
  Pause,
  Play,
  Shuffle,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";

import photo1 from "@/public/caspar/casparCamilleRubin_1200x1600px_1.webp";
import photo2 from "@/public/caspar/casparCamilleRubin_1200x1600px_2.webp";
import photo3 from "@/public/caspar/casparCamilleRubin_1200x1600px_3.webp";
import photo4 from "@/public/caspar/casparCamilleRubin_1200x1600px_4.webp";
import photo5 from "@/public/caspar/casparCamilleRubin_1200x1600px_5.webp";
import photo6 from "@/public/caspar/casparCamilleRubin_1200x1600px_6.webp";
import photo7 from "@/public/caspar/casparCamilleRubin_1200x1600px_7.webp";
import photo8 from "@/public/caspar/casparCamilleRubin_1200x1600px_8.webp";
import { createDither, type Dither } from "@/lib/dither";
import {
  SLICE_COUNT,
  countMinSwaps,
  createScrambledOrder,
  isSorted,
  swapSlices,
} from "@/lib/photo-sort";
import { COLORS } from "@/lib/site";
import { cn } from "@/lib/utils";

const PHOTOS: { image: StaticImageData; alt: string }[] = [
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

const PHOTO_SIZES =
  "(max-width: 767px) and (orientation: portrait) 100vw, 75vh";
const SLIDE_MS = 7000;
const SWIPE_PX = 50;

const CONTROL_CLASS =
  "flex min-h-14 min-w-12 cursor-pointer items-center justify-center gap-2 border-l-2 border-foreground px-3 min-[360px]:px-4 font-semibold transition-colors duration-100 hover:bg-foreground hover:text-background focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-ink";

function patternSource(image: StaticImageData) {
  return getImageProps({ src: image, alt: "", width: 640, height: 853 }).props
    .src;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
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

export function PhotoStage({
  heading,
  caption,
}: {
  heading: ReactNode;
  caption: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const ditherRef = useRef<Dither | null>(null);
  const swipeStart = useRef<number | null>(null);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [color, setColor] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [session, setSession] = useState<SortSession | null>(null);
  const { resolvedTheme } = useTheme();
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  );

  const photo = PHOTOS[index];
  const isSorting = session !== null;
  const order = session && !session.solved ? session.order : null;

  useEffect(() => {
    if (!canvasRef.current || !photoRef.current) return;
    const dither = createDither(canvasRef.current, photoRef.current, COLORS);
    ditherRef.current = dither;
    return () => {
      dither?.destroy();
      ditherRef.current = null;
    };
  }, []);

  useEffect(() => {
    ditherRef.current?.update({
      order,
      color,
      dark: resolvedTheme === "dark",
      playing,
      reducedMotion,
    });
  }, [order, color, resolvedTheme, playing, reducedMotion]);

  useEffect(() => {
    ditherRef.current?.show(patternSource(photo.image));
  }, [photo]);

  const goTo = (step: number) => {
    setIndex((i) => (i + step + PHOTOS.length) % PHOTOS.length);
    setSession((prev) => (prev ? createSession() : null));
  };

  useEffect(() => {
    if (!playing || reducedMotion || isSorting || hovering) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % PHOTOS.length),
      SLIDE_MS
    );
    return () => window.clearTimeout(timer);
  }, [index, playing, reducedMotion, isSorting, hovering]);

  const handlePointerMove = (event: PointerEvent) => {
    setHovering(true);
    ditherRef.current?.point({ x: event.clientX, y: event.clientY });
  };

  const handlePointerLeave = () => {
    swipeStart.current = null;
    setHovering(false);
    ditherRef.current?.point(null);
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null || isSorting) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) > SWIPE_PX) goTo(distance < 0 ? 1 : -1);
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
      return {
        ...prev,
        order: nextOrder,
        swaps: prev.swaps + 1,
        selectedSlot: null,
        solved: isSorted(nextOrder),
      };
    });
  };

  return (
    <section
      aria-label="Profile photos"
      aria-roledescription="carousel"
      data-slot="photo-stage"
      className="border-b-2 border-foreground"
    >
      <div className="relative -mt-18 h-[calc(100svh-8.75rem)] min-h-[calc(133.33vw+3rem)] overflow-hidden wide:flex wide:h-[calc(100svh-3.625rem)] wide:min-h-72 wide:justify-end">
        <div
          className={cn(
            "pointer-events-none absolute bottom-0 left-0 z-10",
            // The name overlaps the photo here and would hide the slices.
            order && "max-lg:portrait:opacity-0"
          )}
        >
          {heading}
        </div>

        <div
          ref={photoRef}
          className="relative aspect-[3/4] w-full shrink-0 touch-pan-y select-none wide:h-full wide:w-auto"
          onPointerDown={(event) => {
            swipeStart.current = event.clientX;
            handlePointerMove(event);
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
        >
          <Image
            src={photo.image}
            alt={photo.alt}
            fill
            sizes={PHOTO_SIZES}
            quality={90}
            priority={index === 0}
            draggable={false}
            className="object-cover"
          />

          {order && (
            <div
              className="absolute inset-0 z-10 flex flex-col"
              role="group"
              aria-label="Scrambled photo slices"
              data-slot="photo-slices"
            >
              {order.map((pieceIndex, slotIndex) => {
                const isSelected = session?.selectedSlot === slotIndex;

                return (
                  <button
                    key={slotIndex}
                    type="button"
                    onClick={() => handleSliceClick(slotIndex)}
                    aria-pressed={isSelected}
                    aria-label={`Slice ${slotIndex + 1}, piece ${pieceIndex + 1}${isSelected ? ", selected" : ""}`}
                    className="relative flex-1 cursor-pointer border-b-2 border-primary last:border-b-0 hover:bg-primary/25 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary aria-pressed:bg-primary/60"
                  >
                    <span
                      aria-hidden="true"
                      className={
                        pieceIndex === slotIndex
                          ? "absolute right-0 bottom-0 flex size-11 items-center justify-center bg-primary text-lg font-bold text-ink tabular-nums"
                          : "absolute right-0 bottom-0 flex size-11 items-center justify-center bg-background text-lg font-bold text-foreground tabular-nums"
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

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 max-w-none [image-rendering:pixelated]"
        />
      </div>

      <div className="flex flex-col border-t-2 border-foreground wide:flex-row wide:items-stretch wide:justify-between">
        <p className="flex min-h-20 items-center px-5 text-lg leading-6 font-semibold text-balance sm:px-10 wide:min-h-14 wide:text-base wide:leading-5 lg:text-lg">
          {caption}
        </p>

        <div
          className="flex items-stretch border-t-2 border-foreground tabular-nums wide:border-t-0"
          data-slot="photo-controls"
        >
          <span className="flex min-w-0 flex-1 items-center px-4 font-medium whitespace-nowrap sm:pl-10 wide:px-5">
            {session === null ? (
              <span>
                <span className="sr-only">Photo </span>
                {index + 1} / {PHOTOS.length}
              </span>
            ) : session.solved ? (
              <span role="status">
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
            <>
              <button
                type="button"
                onClick={() => goTo(-1)}
                aria-label="Previous photo"
                className={CONTROL_CLASS}
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(1)}
                aria-label="Next photo"
                className={CONTROL_CLASS}
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={playing ? "Pause animation" : "Play animation"}
                  className={CONTROL_CLASS}
                >
                  {playing ? (
                    <Pause className="size-5" aria-hidden="true" />
                  ) : (
                    <Play className="size-5" aria-hidden="true" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => setColor((value) => !value)}
                aria-pressed={color}
                aria-label="Show photos in color"
                className={CONTROL_CLASS}
              >
                <Palette className="size-5" aria-hidden="true" />
                <span className="hidden lg:inline">Color</span>
              </button>
              <button
                type="button"
                onClick={() => setSession(createSession())}
                aria-label="Scramble photo slices to sort"
                className={CONTROL_CLASS}
              >
                <Shuffle className="size-5" aria-hidden="true" />
                <span className="hidden lg:inline">Scramble</span>
              </button>
            </>
          ) : (
            <>
              {session.solved && (
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className={CONTROL_CLASS}
                >
                  Next
                  <ArrowRight className="size-5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSession(null)}
                aria-label="Exit photo sort"
                className={CONTROL_CLASS}
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
