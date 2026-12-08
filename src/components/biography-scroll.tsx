"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { sfx } from "@/lib/sound";

export function BiographyScroll() {
  const scroll = useRef<HTMLElement>(null);
  useEffect(() => {
    const chapter = scroll.current;
    if (!chapter) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 1;
    function measure() {
      frame = 0;
      if (!chapter) return;
      const { top, bottom } = chapter.getBoundingClientRect();
      const progress = motion.matches || chapter.contains(document.activeElement) ? 1 :
        Math.max(0, Math.min(1, (innerHeight * .94 - top) / (innerHeight * .57), bottom / (innerHeight * .32)));
      chapter.style.setProperty("--unrolled", String(progress));
      if (previous === 0 && progress > 0) sfx("parchment");
      previous = progress;
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(measure); }
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    chapter.addEventListener("focusin", measure);
    chapter.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      chapter.removeEventListener("focusin", measure);
      chapter.removeEventListener("focusout", schedule);
    };
  }, []);
  return (
    <section ref={scroll} id="story" className="shell scroll-chapter" aria-labelledby="story-title">
      <h2 id="story-title">About Snupi</h2>
      <div className="bio-scroll">
        <div className="bio-scroll__roller bio-scroll__roller--top" aria-hidden="true" />
        <div className="bio-scroll__roll"><div className="bio-scroll__paper">
          <p className="bio-scroll__text">I’m Pascal Stamatov. On stream I go by Snupi, and I play from Sofia, Bulgaria. In League of Legends I’m usually on Zed. A shadow left behind a few seconds earlier can become an escape route or a way back into the fight.</p>
          <p className="bio-scroll__text">In osu!standard, timing takes a different form. I play Double Time and chase full combos. In the replay archive you can follow the cursor through Scarlet Night or see how the jumps change in a Hard Rock run.</p>
          <p className="bio-scroll__text">Away from the stream, I write and work on Pascal’s Relativity, my independent research project. The observatory brings the study and its companion simulation together. My book, The Valley of the Roses, starts here in Sofia and follows a more personal thread into science and cosmic horror.</p>
          <footer className="bio-scroll__footer"><Link href="/about" className="ink-link">Read Pascal’s story ↗</Link><Image src="/art/crest.webp" alt="" width={44} height={44} className="bio-scroll__crest" /></footer>
        </div><div className="bio-scroll__roller bio-scroll__roller--bottom" aria-hidden="true" /></div>
      </div>
    </section>
  );
}
