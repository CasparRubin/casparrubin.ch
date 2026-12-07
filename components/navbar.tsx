import Image from "next/image";
import Link from "next/link";
import brandIcon from "@/app/icon.png";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Image
            src={brandIcon}
            alt="Caspar Rubin"
            width={24}
            height={24}
            className="size-6 rounded-[6px] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="text-sm font-medium tracking-tight">
            <span className="sm:hidden">
              Caspar{" "}
              <span className="text-muted-foreground font-normal">Rubin</span>
            </span>
            <span className="hidden sm:inline">
              Caspar Camille{" "}
              <span className="text-muted-foreground font-normal">Rubin</span>
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <a
            href="https://www.linkedin.com/in/caspar-camille-rubin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            className="group inline-flex size-9 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border/80 hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Image
              src="/more/linkedin_64px.png"
              alt=""
              width={16}
              height={16}
              unoptimized
              className="size-4 object-contain opacity-75 transition-opacity group-hover:opacity-100"
            />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
