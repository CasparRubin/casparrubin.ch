"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { EMAIL } from "@/lib/site";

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
      className="flex h-16 w-full cursor-pointer items-center justify-between bg-foreground px-6 text-base font-medium text-background transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground sm:px-10 sm:text-lg"
    >
      {emailCopied ? (
        <>
          <span aria-live="polite">Copied!</span>
          <Check className="size-5 shrink-0" aria-hidden="true" />
        </>
      ) : (
        <>
          <span>{EMAIL}</span>
          <Copy className="size-5 shrink-0" aria-hidden="true" />
        </>
      )}
    </button>
  );
}
