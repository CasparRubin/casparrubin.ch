import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { SketchFrame, SketchUnderline } from "@/components/sketch";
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
  "-outline-offset-2 transition-colors hover:bg-foreground hover:text-background";

export function Helvety() {
  return (
    <div className="flex flex-col">
      <div className="grid gap-6 px-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
          {/* Monochrome line drawing that fills in with color as you scroll to the bottom. */}
          <div
            data-slot="helvety-logo"
            className="relative size-20 shrink-0 -rotate-[0.6deg] sm:size-24"
          >
            <SketchFrame className="text-line/70" />
            <svg
              viewBox="0 0 500 500"
              aria-hidden="true"
              className="absolute inset-0 size-full fill-none stroke-foreground/65"
            >
              <path
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.25"
                d="M307.62 414.31h-96.68V288.82H95.95v-84.96h114.99V85.7h96.68zM0 85.69h95.95v104.47H55.84v114h40.11v110.14H0"
              />
            </svg>
            <div className="logo-fill relative size-full bg-[#ff0000]">
              <Image
                src={logo}
                alt="Helvety logo"
                loading="eager"
                className="size-full"
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3>
                <span className="block text-xs leading-5 tracking-wide text-muted">
                  Building{" "}
                </span>
                <span
                  data-slot="fact"
                  className="block text-2xl leading-8 font-semibold tracking-tight text-foreground lg:text-[1.75rem] lg:leading-9"
                >
                  <SketchUnderline>Helvety</SketchUnderline>
                </span>
              </h3>
              <div className="self-end pb-1">
                <Tag>Private startup</Tag>
              </div>
            </div>

            <p className="mt-3 max-w-xl text-sm leading-6 text-pretty text-foreground/85">
              Open-source, local-first software, engineered in Switzerland. No
              accounts, no uploads, no analytics.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
          {LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between gap-4 border border-line/60 px-4 py-2.5 text-xs font-medium ${HOVER_CLASS}`}
            >
              <span className="truncate">{label}</span>
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {SOLUTIONS.map(({ name, text, slug }) => (
          <li
            key={slug}
            className="rule-t pen-fine flex sm:max-lg:even:rule-l lg:not-[:nth-child(3n+1)]:rule-l [--over-end:0.5rem]"
          >
            <a
              href={`${SOLUTIONS_URL}/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex flex-1 items-start justify-between gap-3 px-5 py-4 lg:px-7 ${HOVER_CLASS}`}
            >
              <span className="min-w-0">
                <span className="block text-sm leading-5 font-medium">
                  {name}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted group-hover:text-background/85">
                  {text}
                </span>
              </span>
              <ArrowUpRight
                className="mt-0.5 size-3.5 shrink-0 text-muted/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-background"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
