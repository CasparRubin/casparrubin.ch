import Image from "next/image";
import Link from "next/link";
import brandIcon from "@/app/icon.png";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  return (
    <header className="relative z-20 flex h-18 items-center justify-between px-5 sm:px-10">
      <Link
        href="/"
        className="bg-background p-1.5 focus-visible:outline-3 focus-visible:outline-primary"
      >
        <Image
          src={brandIcon}
          alt="Caspar Rubin"
          width={40}
          height={40}
          className="size-10"
        />
      </Link>
      <ThemeToggle />
    </header>
  );
}
