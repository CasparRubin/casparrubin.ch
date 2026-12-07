"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

import { EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function CopyEmailButton() {
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setEmailCopied(true);
      window.setTimeout(() => {
        setEmailCopied(false);
      }, 2500);
    } catch {
      setEmailCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopyEmail}
      aria-label={
        emailCopied
          ? "Email address copied to clipboard"
          : `Copy ${EMAIL} to clipboard`
      }
      className={cn(
        "group inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        emailCopied
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-border/80 bg-card text-foreground shadow-2xs hover:border-foreground/25 hover:bg-muted/60"
      )}
    >
      {emailCopied ? (
        <>
          <Check className="size-3.5 shrink-0" aria-hidden="true" />
          <span aria-live="polite">Copied!</span>
        </>
      ) : (
        <>
          <Mail
            className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            aria-hidden="true"
          />
          <span>{EMAIL}</span>
          <Copy
            className="size-3 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-foreground"
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );
}
