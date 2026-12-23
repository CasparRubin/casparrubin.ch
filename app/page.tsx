import type { ReactNode } from "react";
import Image from "next/image";

import {
  BIRTH_YEAR,
  EMAIL,
  EMPLOYERS,
  HOME_CITY,
  JOB_TITLE,
  LINKS,
  MARRIED_YEAR,
  NAME,
  PHOTOS,
} from "@/lib/site";

/**
 * The first tone, then one step per photo, spread evenly over the strip's
 * scroll range.
 */
const TONES = `:root{--tone:${PHOTOS[0].tone}}@keyframes tones{${PHOTOS.map(
  ({ tone }, index) => {
    const start = Math.max(0, (index - 0.5) / (PHOTOS.length - 1)) * 100;
    const end = index === PHOTOS.length - 1 ? ",100%" : "";
    return `${start.toFixed(2)}%${end}{--tone:${tone}}`;
  }
).join("")}}`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 text-lg font-semibold md:mb-7">{title}</h2>
      {children}
    </section>
  );
}

export default function Page() {
  return (
    <>
      <style href="tones" precedence="default">
        {TONES}
      </style>

      <main>
        <header className="px-(--gutter) pt-5 md:pt-6">
          <h1 className="display -ml-[0.04em] text-[39vw] md:text-[14.6vw] md:whitespace-nowrap">
            {Object.values(NAME).map((name) => (
              <span key={name} className="block md:inline">
                {name}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 text-xl leading-tight font-medium text-balance md:mt-[3.4vw] md:text-2xl">
            {JOB_TITLE}
          </p>
        </header>

        <ul
          aria-label="Photos"
          tabIndex={0}
          className="photo-strip mt-7 flex gap-2 overflow-x-auto px-(--gutter) pb-4 -outline-offset-4! md:mt-8 md:gap-3"
        >
          {PHOTOS.map(({ id, alt }, index) => (
            <li
              key={id}
              className="w-[72vw] max-w-80 shrink-0 snap-start md:w-[clamp(17rem,45svh,30rem)] md:max-w-none"
            >
              <Image
                src={`/caspar/casparCamilleRubin_1200x1600px_${id}.webp`}
                alt={alt}
                width={1200}
                height={1600}
                sizes="(max-width: 767px) 72vw, 480px"
                loading={index < 2 ? "eager" : "lazy"}
                className="h-auto w-full"
              />
            </li>
          ))}
        </ul>

        <div className="grid gap-16 px-(--gutter) py-16 md:grid-cols-[7fr_5fr] md:gap-12 md:py-28">
          <Section title="Work">
            <ol className="space-y-9 md:space-y-12">
              {EMPLOYERS.map(({ name, jobs }) => (
                <li key={name}>
                  <h3 className="text-3xl leading-none font-semibold tracking-tight md:text-5xl">
                    {name}
                  </h3>
                  <ol className="mt-3 space-y-3 text-lg leading-snug md:mt-4 md:space-y-1">
                    {jobs.map(({ title, from, to }) => (
                      <li key={from} className="lg:flex lg:gap-6">
                        <p className="shrink-0 lg:w-48">
                          {from} – {to ?? "today"}
                        </p>
                        <p>{title}</p>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </Section>

          <div className="flex flex-col justify-between gap-16">
            <Section title="Home & family">
              <p className="text-2xl leading-tight font-medium tracking-tight text-pretty md:text-3xl">
                Living in {HOME_CITY}. Born in {BIRTH_YEAR}, married in{" "}
                {MARRIED_YEAR}, one daughter and one dog.
              </p>
            </Section>

            <Section title="Free time">
              <p className="text-2xl leading-tight font-medium tracking-tight text-pretty md:text-3xl">
                Building <a href={LINKS.helvety}>Helvety</a>, my private
                startup.
              </p>
              <p className="mt-4 max-w-md text-lg leading-snug">
                Open-source, local-first software, engineered in Switzerland. No
                accounts, no uploads, no analytics.
              </p>
            </Section>
          </div>
        </div>
      </main>

      <footer className="bg-black px-(--gutter) pt-10 pb-8 text-(--tone) transition-colors duration-500 md:pt-14 md:pb-10">
        <h2 className="text-lg font-semibold">Contact</h2>
        <a
          href={`mailto:${EMAIL}`}
          className="display mt-6 block text-[14.2vw] leading-none! no-underline hover:underline md:text-[14.6vw]"
        >
          {EMAIL}
        </a>
        <p className="mt-8 flex gap-8 text-xl font-medium">
          <a href={LINKS.linkedin}>LinkedIn</a>
          <a href={LINKS.github}>GitHub</a>
        </p>
      </footer>
    </>
  );
}
