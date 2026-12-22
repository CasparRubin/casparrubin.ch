import { ArrowUpRight } from "lucide-react";

import { CopyEmailButton } from "@/components/copy-email-button";
import { PhotoStage } from "@/components/photo-stage";
import { Timeline } from "@/components/timeline";
import { EMPLOYER, JOB_TITLE, SITE_NAME } from "@/lib/site";

const LINKS = [
  { label: "Helvety", href: "https://helvety.com" },
  {
    label: "GitHub",
    href: "https://github.com/orgs/Helvety-by-Rubin/repositories",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/caspar-camille-rubin",
  },
] as const;

export default function Page() {
  return (
    <>
      <PhotoStage
        caption={JOB_TITLE}
        heading={
          <h1 className="flex flex-col items-start text-[clamp(3.5rem,19vw,6rem)] leading-none font-extrabold tracking-[-0.01em] wide:text-[min(11.5vw,21svh)]">
            {SITE_NAME.split(" ").map((part) => (
              <span
                key={part}
                className="-mt-px bg-background pr-[0.18em] pb-[0.08em] pl-5 leading-[0.9] sm:pl-10"
              >
                {part}{" "}
              </span>
            ))}
          </h1>
        }
      />

      <section
        aria-label="Timeline"
        className="border-b-2 border-foreground px-5 py-16 sm:px-10 md:py-24"
      >
        <Timeline />
      </section>

      <section
        aria-label="Work"
        className="grid text-[clamp(1.6rem,3.1vw,2.9rem)] leading-[1.12] font-bold tracking-[-0.02em] md:grid-cols-2"
      >
        <p className="px-5 py-14 sm:px-10 md:py-24">
          I work at the {EMPLOYER} and live in Basel.
        </p>
        <p className="border-t-2 border-foreground px-5 py-14 sm:px-10 md:border-t-0 md:border-l-2 md:py-24">
          In my free time I build Helvety, open source and{" "}
          <span className="whitespace-nowrap">local-first</span> software.
        </p>
      </section>

      <footer className="bg-primary text-ink">
        <CopyEmailButton />
        <ul className="grid border-t-2 border-ink sm:grid-cols-3">
          {LINKS.map(({ label, href }) => (
            <li
              key={label}
              className="border-ink not-first:border-t-2 sm:not-first:border-t-0 sm:not-first:border-l-2"
            >
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-20 items-center justify-between px-5 text-2xl font-bold transition-colors duration-100 hover:bg-ink hover:text-white focus-visible:outline-4 focus-visible:-outline-offset-6 focus-visible:outline-ink sm:px-10"
              >
                {label}
                <ArrowUpRight
                  className="size-7 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  );
}
