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
      className="group flex w-full cursor-pointer flex-col items-start gap-8 px-5 py-16 text-left transition-colors duration-100 hover:bg-ink hover:text-white focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-ink sm:px-10 md:py-24"
    >
      <span className="text-[min(9.1vw,11rem)] leading-none font-extrabold tracking-[-0.01em]">
        {EMAIL}
      </span>
      <span className="flex items-center gap-3 text-2xl font-bold">
        {emailCopied ? (
          <>
            <span aria-live="polite">Copied!</span>
            <Check className="size-7 shrink-0" aria-hidden="true" />
          </>
        ) : (
          <>
            <span>Copy email address</span>
            <Copy className="size-7 shrink-0" aria-hidden="true" />
          </>
        )}
      </span>
    </button>
  );
}
