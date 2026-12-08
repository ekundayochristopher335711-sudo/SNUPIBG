"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** The opening wash is decorative and leaves the underlying section interactive. */
export function ChronicleMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const chapters = document.querySelectorAll<HTMLElement>("[data-chronicle]");
    const sections = document.querySelectorAll<HTMLElement>("main section, main article");
    const sectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const section = entry.target as HTMLElement;
        section.dataset.scrollReveal = "entered";
        sectionObserver.unobserve(section);
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -10% 0px" });
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) {
        section.dataset.scrollReveal = "entered";
      } else {
        section.dataset.scrollReveal = "waiting";
        sectionObserver.observe(section);
      }
    });
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.chronicle = "entered";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.16 });

    chapters.forEach((chapter) => observer.observe(chapter));
    return () => { observer.disconnect(); sectionObserver.disconnect(); };
  }, [pathname]);

  return null;
}
