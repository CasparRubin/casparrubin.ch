import Image from "next/image";

import { SketchFrame } from "@/components/sketch";
import photo1 from "@/public/caspar/casparCamilleRubin_1200x1600px_1.webp";
import photo2 from "@/public/caspar/casparCamilleRubin_1200x1600px_2.webp";
import photo3 from "@/public/caspar/casparCamilleRubin_1200x1600px_3.webp";
import photo4 from "@/public/caspar/casparCamilleRubin_1200x1600px_4.webp";
import photo5 from "@/public/caspar/casparCamilleRubin_1200x1600px_5.webp";
import photo6 from "@/public/caspar/casparCamilleRubin_1200x1600px_6.webp";
import photo7 from "@/public/caspar/casparCamilleRubin_1200x1600px_7.webp";
import photo8 from "@/public/caspar/casparCamilleRubin_1200x1600px_8.webp";
import photo9 from "@/public/caspar/casparCamilleRubin_1200x1600px_9.webp";
import photo10 from "@/public/caspar/casparCamilleRubin_1200x1600px_10.webp";
import photo11 from "@/public/caspar/casparCamilleRubin_1200x1600px_11.webp";
import photo12 from "@/public/caspar/casparCamilleRubin_1200x1600px_12.webp";
import photo13 from "@/public/caspar/casparCamilleRubin_1200x1600px_13.webp";
import photo14 from "@/public/caspar/casparCamilleRubin_1200x1600px_14.webp";

const PHOTOS = [
  {
    image: photo4,
    alt: "Caspar Camille Rubin looking up under snowy branches",
    tilt: "-rotate-[0.7deg]",
  },
  {
    image: photo10,
    alt: "Caspar and his daughter watching an orange sunset on the beach",
    tilt: "rotate-[0.6deg]",
  },
  {
    image: photo1,
    alt: "Caspar hiking below a snowy mountain",
    tilt: "-rotate-[0.45deg]",
  },
  {
    image: photo11,
    alt: "Caspar resting on a couch with his dog beside him",
    tilt: "rotate-[0.75deg]",
  },
  {
    image: photo9,
    alt: "Caspar walking hand in hand with his daughter on a promenade",
    tilt: "-rotate-[0.55deg]",
  },
  {
    image: photo3,
    alt: "Caspar at a desk with two monitors",
    tilt: "rotate-[0.5deg]",
  },
  {
    image: photo14,
    alt: "Caspar walking on a snowy mountain path with his daughter",
    tilt: "-rotate-[0.65deg]",
  },
  {
    image: photo5,
    alt: "Caspar walking a dog along a canal",
    tilt: "rotate-[0.55deg]",
  },
  {
    image: photo13,
    alt: "Caspar on a park bench wearing a Helvety bag while holding his daughter",
    tilt: "-rotate-[0.5deg]",
  },
  {
    image: photo6,
    alt: "Caspar on a beach under a purple evening sky",
    tilt: "rotate-[0.7deg]",
  },
  {
    image: photo8,
    alt: "Caspar and a small child on a wooden sled",
    tilt: "-rotate-[0.6deg]",
  },
  {
    image: photo12,
    alt: "Caspar standing in a sunny garden under a lawn sprinkler",
    tilt: "rotate-[0.45deg]",
  },
  {
    image: photo2,
    alt: "Caspar lying down with a dog on one arm",
    tilt: "-rotate-[0.7deg]",
  },
  {
    image: photo7,
    alt: "Caspar holding a small child's hand beside a cow",
    tilt: "rotate-[0.55deg]",
  },
] as const;

export function Photos({ className }: { className: string }) {
  return (
    <section
      aria-label="Photos"
      className={`grid grid-cols-2 gap-3 p-4 lg:grid-cols-7 lg:gap-3.5 lg:p-5 ${className}`}
    >
      {PHOTOS.map(({ image, alt, tilt }, index) => (
        <div
          key={alt}
          data-slot="photo"
          className={`relative aspect-3/4 w-full bg-foreground/[0.03] transition-transform duration-200 hover:z-1 hover:rotate-0 ${tilt}`}
        >
          <SketchFrame className="text-line/85" />
          <div className="relative size-full overflow-hidden">
            <Image
              src={image}
              alt={alt}
              sizes="(max-width: 1023px) 46vw, 12vw"
              quality={85}
              priority={index < 7}
              className="size-full object-cover"
            />
          </div>
        </div>
      ))}
    </section>
  );
}
