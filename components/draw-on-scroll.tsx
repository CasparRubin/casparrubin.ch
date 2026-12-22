"use client";

import { useEffect } from "react";

/** Starts the line animations of each [data-draw] element once it is in view. */
export function DrawOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-drawn", "");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -40px 0px" }
    );
    for (const element of document.querySelectorAll("[data-draw]")) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return null;
}
