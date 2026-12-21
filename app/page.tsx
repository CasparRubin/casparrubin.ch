import Image from "next/image";
import {
  AppWindow,
  ArrowUpRight,
  Briefcase,
  Cake,
  Code,
  Database,
  Heart,
  MapPin,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { CopyEmailButton } from "@/components/copy-email-button";
import { LiveAge } from "@/components/live-age";
import { ProfileCarousel } from "@/components/profile-carousel";
import {
  BIRTH,
  DAUGHTER_BIRTH,
  DOG_BIRTH,
  EMPLOYER,
  JOB_ROLES,
  MARRIED_YEAR,
  SERVICES,
} from "@/lib/site";

const SERVICE_ICONS: Record<(typeof SERVICES)[number]["id"], LucideIcon> = {
  automate: Workflow,
  build: AppWindow,
  connect: Database,
};

export default function Page() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center py-10 sm:py-14 lg:py-16">
      <div className="grid w-full items-start gap-10 lg:grid-cols-[340px_1fr] lg:items-center lg:gap-14 xl:grid-cols-[370px_1fr] xl:gap-16">
        <div className="animate-fade-up mx-auto w-full max-w-[300px] sm:max-w-[330px] lg:max-w-none">
          <ProfileCarousel />
        </div>

        <div
          className="animate-fade-up flex flex-col items-center text-center lg:items-start lg:text-left"
          style={{ animationDelay: "70ms" }}
        >
          <h1 className="font-serif text-4xl font-medium tracking-[-0.02em] text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.06]">
            <span className="sm:hidden">
              Caspar{" "}
              <span className="font-normal italic text-muted-foreground">
                Rubin
              </span>
            </span>
            <span className="hidden sm:inline">
              Caspar Camille{" "}
              <span className="font-normal italic text-muted-foreground">
                Rubin
              </span>
            </span>
          </h1>

          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-medium tracking-tight text-foreground/85 sm:text-[15px] lg:justify-start">
            <span className="inline-flex items-center gap-2">
              <span
                className="size-1.5 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>{JOB_ROLES[0]}</span>
            </span>{" "}
            <span className="font-normal text-primary/75">&amp;</span>{" "}
            <span>{JOB_ROLES[1]}</span>
          </p>

          <ul className="mt-6 flex flex-col items-center gap-2 text-sm leading-6 text-muted-foreground sm:text-[15px] sm:leading-6 lg:items-start">
            <li className="flex items-start justify-center gap-2.5 lg:justify-start">
              <span
                className="flex h-6 shrink-0 items-center"
                aria-hidden="true"
              >
                <Cake className="size-3.5 text-primary/85" />
              </span>
              <span>
                Born in{" "}
                <span className="font-medium text-foreground">
                  {BIRTH.year}
                </span>
                <LiveAge
                  year={BIRTH.year}
                  month={BIRTH.month}
                  day={BIRTH.day}
                />
              </span>
            </li>
            <li className="flex items-start justify-center gap-2.5 lg:justify-start">
              <span
                className="flex h-6 shrink-0 items-center"
                aria-hidden="true"
              >
                <MapPin className="size-3.5 text-primary/85" />
              </span>
              <span>
                Living in{" "}
                <span className="font-medium text-foreground">Basel</span>
              </span>
            </li>
            <li className="flex items-start justify-center gap-2.5 lg:justify-start">
              <span
                className="flex h-6 shrink-0 items-center"
                aria-hidden="true"
              >
                <Heart className="size-3.5 text-primary/85" />
              </span>
              <span>
                Married in{" "}
                <span className="font-medium text-foreground">
                  {MARRIED_YEAR}
                </span>
                , one daughter
                <LiveAge
                  year={DAUGHTER_BIRTH.year}
                  month={DAUGHTER_BIRTH.month}
                  day={DAUGHTER_BIRTH.day}
                />
                , one dog
                <LiveAge
                  year={DOG_BIRTH.year}
                  month={DOG_BIRTH.month}
                  day={DOG_BIRTH.day}
                />
              </span>
            </li>
            <li className="flex items-start justify-center gap-2.5 lg:justify-start">
              <span
                className="flex h-6 shrink-0 items-center"
                aria-hidden="true"
              >
                <Briefcase className="size-3.5 text-primary/85" />
              </span>
              <span>
                Working at{" "}
                <span className="font-medium text-foreground">{EMPLOYER}</span>
              </span>
            </li>
            <li className="flex items-start justify-center gap-2.5 lg:justify-start">
              <span
                className="flex h-6 shrink-0 items-center"
                aria-hidden="true"
              >
                <Code className="size-3.5 text-primary/85" />
              </span>
              <span>
                Building open source software at{" "}
                <a
                  href="https://helvety.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary/60"
                >
                  Helvety
                </a>{" "}
                in my free time
              </span>
            </li>
          </ul>

          <div className="mt-7 w-full border-t border-border/70 pt-6">
            <h2 className="font-serif text-xl font-medium tracking-tight text-foreground">
              What I do
            </h2>
            <ul className="mt-4 flex flex-col gap-5 text-left">
              {SERVICES.map(({ id, title, description, tools }) => {
                const Icon = SERVICE_ICONS[id];
                return (
                  <li key={id} className="flex items-start gap-3.5">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                      aria-hidden="true"
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-medium leading-6 text-foreground">
                        {title}
                      </h3>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {description}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                        With {tools.join(", ")}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-7 w-full">
            <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-4 text-left shadow-xs sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/50 via-primary/15 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-primary/10 blur-2xl dark:bg-primary/15"
              />

              <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-background shadow-2xs">
                    <Image
                      src="/more/helvety_64px.png"
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="size-5 object-contain"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold tracking-tight text-foreground">
                        Helvety
                      </span>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-primary">
                        Open Source
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Private, local-first apps, browser tools &amp; extensions
                      — engineered in Switzerland.
                    </p>
                  </div>
                </div>

                <a
                  href="https://helvety.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground shadow-xs transition-all duration-200 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>Helvety</span>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3.5">
                <a
                  href="https://github.com/orgs/Helvety-by-Rubin/repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3.5 text-xs font-medium text-foreground shadow-2xs transition-all duration-200 hover:border-foreground/25 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Image
                    src="/more/github_64px.png"
                    alt=""
                    width={14}
                    height={14}
                    unoptimized
                    className="size-3.5 object-contain dark:invert"
                  />
                  <span>GitHub</span>
                  <ArrowUpRight
                    className="size-3 text-muted-foreground/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </a>
                <CopyEmailButton />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
