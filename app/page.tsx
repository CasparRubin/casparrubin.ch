import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { BaselTime } from "@/components/basel-time";
import { CopyEmailButton } from "@/components/copy-email-button";
import { LiveAge } from "@/components/live-age";
import { ProfileCarousel } from "@/components/profile-carousel";
import {
  BIRTH,
  DAUGHTER_BIRTH,
  DOG_BIRTH,
  EMPLOYER,
  JOB_TITLE,
  MARRIED_YEAR,
  SITE_NAME,
} from "@/lib/site";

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

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-x-4 border-t border-border px-6 py-3 sm:grid-cols-[8rem_1fr] sm:px-10 lg:short:py-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}

export default function Page() {
  return (
    <div className="lg:grid lg:grid-cols-[42%_1fr]">
      <div className="lg:sticky lg:top-0 lg:h-svh">
        <ProfileCarousel />
      </div>

      <div className="flex flex-col lg:min-h-svh lg:border-l lg:border-border lg:pt-16">
        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:short:py-4">
          <h1 className="text-[clamp(2.75rem,14vw,7rem)] leading-[0.95] font-semibold tracking-[-0.035em] text-foreground [font-stretch:118%] lg:text-[clamp(2.75rem,min(6.4vw,12svh),7.5rem)]">
            {SITE_NAME.split(" ").map((part) => (
              <span key={part} className="block">
                {part}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 text-base text-balance text-foreground sm:text-lg">
            {JOB_TITLE}
          </p>
        </div>

        <dl className="text-[15px] leading-6">
          <Fact label="Born">
            {BIRTH.year}
            <LiveAge {...BIRTH} />
          </Fact>
          <Fact label="Lives in">
            Basel
            <BaselTime />
          </Fact>
          <Fact label="Family">
            Married in {MARRIED_YEAR}, one daughter
            <LiveAge {...DAUGHTER_BIRTH} />, one dog
            <LiveAge {...DOG_BIRTH} />
          </Fact>
          <Fact label="Works at">{EMPLOYER}</Fact>
          <Fact label="Builds">
            Helvety, open source and local-first software, in my free time
          </Fact>
        </dl>

        <CopyEmailButton />

        <ul className="grid grid-cols-3 divide-x divide-border">
          {LINKS.map(({ label, href }) => (
            <li key={label} className="group/item">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-14 items-center justify-between px-4 text-[15px] font-medium transition-colors group-first/item:pl-6 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary sm:px-6 sm:group-first/item:pl-10 sm:group-last/item:pr-10"
              >
                {label}
                <ArrowUpRight
                  className="hidden size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-background min-[360px]:block"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
