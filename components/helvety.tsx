import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { Tag } from "@/components/tag";
import logo from "@/public/helvety.svg";

const SOLUTIONS_URL = "https://helvety.com/solutions";

/** Names and descriptions as on helvety.com. */
const SOLUTIONS = [
  {
    name: "Screen Tools",
    text: "Screenshots, live draw and a PNG editor",
    slug: "helvety-screen-tools",
  },
  {
    name: "Maguna",
    text: "Desktop harness for local open-weight LLMs",
    slug: "maguna",
  },
  {
    name: "Image Editor",
    text: "Annotate and resize images in the browser",
    slug: "helvety-image-editor",
  },
  {
    name: "PDF Tools",
    text: "Merge, reorder, rotate and extract in the browser",
    slug: "helvety-pdf",
  },
  {
    name: "Power Platform Configurator",
    text: "Extension for Power Automate and Power Apps",
    slug: "helvety-power-platform-configurator",
  },
  {
    name: "SPO Explorer",
    text: "Site switcher for SharePoint Online",
    slug: "helvety-spo-explorer",
  },
] as const;

const LINKS = [
  { label: "helvety.com", href: "https://helvety.com" },
  {
    label: "github.com/Helvety-by-Rubin",
    href: "https://github.com/orgs/Helvety-by-Rubin/repositories",
  },
] as const;

const HOVER_CLASS =
  "-outline-offset-2 hover:bg-foreground hover:text-background";

const LOGO_SIZE = "aspect-square w-36 md:w-full wide:w-[calc(4*var(--cell))]";

export function Helvety() {
  return (
    <section
      aria-label="Helvety"
      data-draw
      className="max-wide:rule-t wide:rule-l pen-double wide:[--second:transparent]  [--over-end:100vw] [--over-start:100vw] wide:flex wide:flex-col wide:[--over-end:0.75rem] wide:[--over-start:0.75rem]"
    >
      <div className="grid md:grid-cols-[calc(8*var(--cell))_minmax(0,1fr)] wide:grid-cols-1">
        {/* A line drawing until the signal arrives, see components/signal.tsx. */}
        <div data-slot="helvety-logo" className="relative">
          <svg
            viewBox="0 0 500 500"
            aria-hidden="true"
            className={`absolute top-0 left-0 fill-none stroke-line ${LOGO_SIZE}`}
          >
            <path
              vectorEffect="non-scaling-stroke"
              d="M307.62 414.31h-96.68V288.82H95.95v-84.96h114.99V85.7h96.68zM0 85.69h95.95v104.47H55.84v114h40.11v110.14H0"
            />
          </svg>
          {/* The logo ends in red, so the red can fill the rest of the cell. */}
          <div className="logo-fill relative h-full bg-[#ff0000]">
            <Image
              src={logo}
              alt="Helvety logo"
              loading="eager"
              className={LOGO_SIZE}
            />
          </div>
        </div>
        <div className="md:max-wide:rule-l flex flex-col justify-between [--over-end:1.5rem] [--over-start:0.75rem]">
          <div className="px-(--pad) py-5">
            <h2 className="text-3xl leading-tight font-medium tracking-tight md:text-5xl">
              Helvety
            </h2>
            <p className="mt-3 flex flex-wrap gap-2">
              <Tag>Private startup</Tag>
              <Tag>Free time</Tag>
            </p>
            <p className="mt-4 max-w-xl text-base leading-7 text-pretty lg:text-lg lg:leading-8 wide:text-base wide:leading-7">
              Open-source software, engineered in Switzerland. Private, simple
              and clean: no accounts, no uploads, no analytics.
            </p>
          </div>
          <div className="rule-t grid [--over-start:1.5rem] lg:grid-cols-2 wide:grid-cols-1">
            {LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`max-lg:not-first:rule-t lg:max-wide:not-first:rule-l wide:not-first:rule-t flex items-center justify-between px-(--pad) py-4 [--over-start:0.75rem] ${HOVER_CLASS}`}
              >
                {label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <ul className="grid sm:grid-cols-2 lg:grid-cols-[calc(8*var(--cell))_1fr_1fr] wide:flex-1 wide:grid-cols-1">
        {SOLUTIONS.map(({ name, text, slug }) => (
          <li
            key={slug}
            className="rule-t sm:max-wide:rule-l pen-fine flex [--over-end:0.75rem]"
          >
            <a
              href={`${SOLUTIONS_URL}/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex-1 px-(--pad) py-4 ${HOVER_CLASS}`}
            >
              <span className="block font-medium">{name}</span>
              <span className="block text-xs leading-5 text-muted wide:max-2xl:text-[0.6875rem] group-hover:text-background">
                {text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
