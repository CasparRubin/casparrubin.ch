"use client";

import { useState } from "react";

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
      className="py-1 underline decoration-muted/50 underline-offset-4 hover:decoration-foreground"
    >
      <span aria-live="polite">{emailCopied ? "Copied!" : EMAIL}</span>
    </button>
  );
}
