import Image from "next/image";
import Link from "next/link";
import brandIcon from "@/app/icon.png";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  return (
    <header className="flex h-16 items-center justify-between px-6 sm:px-10 lg:absolute lg:top-0 lg:right-0 lg:left-[42%] lg:z-10">
      <Link
        href="/"
        className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <Image
          src={brandIcon}
          alt="Caspar Rubin"
          width={32}
          height={32}
          className="size-8"
        />
      </Link>
      <ThemeToggle />
    </header>
  );
}
