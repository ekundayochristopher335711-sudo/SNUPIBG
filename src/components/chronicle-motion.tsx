"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** The opening wash is decorative and leaves the underlying section interactive. */
export function ChronicleMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const chapters = document.querySelectorAll<HTMLElement>("[data-chronicle]");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.chronicle = "entered";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.16 });

    chapters.forEach((chapter) => observer.observe(chapter));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
