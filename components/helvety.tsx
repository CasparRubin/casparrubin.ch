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

const LOGO_SIZE = "aspect-square w-36 md:w-full";

/** The logo and the first solution share a column. */
const COLUMNS =
  "md:grid-cols-[calc(8*var(--cell))_minmax(0,1fr)] lg:grid-cols-[calc(7*var(--cell))_minmax(0,1fr)] wide:grid-cols-[calc(6*var(--cell))_minmax(0,1fr)]";
const SOLUTION_COLUMNS =
  "sm:grid-cols-2 md:grid-cols-[calc(8*var(--cell))_minmax(0,1fr)] lg:grid-cols-[calc(7*var(--cell))_1fr_1fr] wide:grid-cols-[calc(6*var(--cell))_1fr_1fr]";

export function Helvety() {
  return (
    <>
      <div
        className={`max-md:mt-5 max-md:rule-t grid lg:grid-rows-[1fr_auto] ${COLUMNS}`}
      >
        {/* A line drawing until the signal arrives, see components/signal.tsx. */}
        <div data-slot="helvety-logo" className="relative lg:row-span-2">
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
        <div className="md:rule-l px-(--pad) py-5">
          <h3>
            <span className="block text-sm leading-6 text-muted min-[120rem]:text-base">
              Building{" "}
            </span>
            <span
              data-slot="fact"
              className="block text-3xl leading-tight font-medium tracking-tight md:text-5xl"
            >
              Helvety
            </span>
          </h3>
          <p className="mt-3">
            <Tag>Private startup</Tag>
          </p>
          <p className="mt-4 max-w-xl text-base leading-7 text-pretty lg:text-lg lg:leading-8">
            Open-source, local-first software, engineered in Switzerland.
            Private, simple and clean: no accounts, no uploads, no analytics.
          </p>
        </div>
        <div className="rule-t lg:rule-l grid md:col-span-2 md:grid-cols-[calc(8*var(--cell))_minmax(0,1fr)] lg:col-span-1 lg:col-start-2 lg:grid-cols-2">
          {LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`max-md:not-first:rule-t md:not-first:rule-l flex items-center justify-between px-(--pad) py-4 [--over-start:0.75rem] ${HOVER_CLASS}`}
            >
              {label}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>

      <ul className={`grid ${SOLUTION_COLUMNS}`}>
        {SOLUTIONS.map(({ name, text, slug }) => (
          <li
            key={slug}
            className="rule-t sm:rule-l pen-fine flex [--over-end:0.75rem]"
          >
            <a
              href={`${SOLUTIONS_URL}/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex-1 px-(--pad) py-4 ${HOVER_CLASS}`}
            >
              <span className="block font-medium">{name}</span>
              <span className="block text-xs leading-5 text-muted group-hover:text-background">
                {text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
