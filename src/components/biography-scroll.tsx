"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sound";

const paragraphs = [
  "I’m Pascal Stamatov. On stream I go by Snupi, and I play from Sofia, Bulgaria. In League of Legends I’m usually on Zed. A shadow left behind a few seconds earlier can become an escape route or a way back into the fight.",
  "In osu!standard, timing takes a different form. I play Double Time and chase full combos. In the replay archive you can follow the cursor through Scarlet Night or see how the jumps change in a Hard Rock run.",
  "Away from the stream, I write and work on Pascal’s Relativity, my independent research project. The observatory brings the study and its companion simulation together. My book, The Valley of the Roses, starts here in Sofia and follows a more personal thread into science and cosmic horror.",
];
const length = paragraphs.join("").length;

export function BiographyScroll() {
  const scroll = useRef<HTMLElement>(null);
  const [letters, setLetters] = useState(length);
  useEffect(() => {
    const chapter = scroll.current;
    if (!chapter) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let progress = chapter.getBoundingClientRect().top >= innerHeight ? 0 : 1;
    let target = progress;
    let ink = 0;
    let last = performance.now();
    function paint(now: number) {
      frame = 0;
      if (!chapter) return;
      const dt = Math.min(80, now - last);
      last = now;
      const distance = target - progress;
      progress += Math.sign(distance) * Math.min(Math.abs(distance), dt / 2400);
      chapter.style.setProperty("--unrolled", String(progress));
      if (progress <= .005) ink = 0;
      else if (target > .05 && progress > .08) ink = Math.min(length, ink + dt / 14);
      setLetters(Math.floor(ink));
      if (Math.abs(target - progress) > .0001 || (target > .05 && ink < length)) frame = requestAnimationFrame(paint);
    }
    function measure() {
      if (!chapter) return;
      const {top, bottom} = chapter.getBoundingClientRect();
      const instant = motion.matches || chapter.contains(document.activeElement);
      const next = instant ? 1 : Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight * .9), bottom / (innerHeight * .7)));
      if (!target && next > 0 && !instant) sfx("parchment");
      target = next;
      if (instant) { ink = length; progress = 1; }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(paint); }
    }
    const schedule = measure;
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
          {paragraphs.map((text, index) => {
            const offset = paragraphs.slice(0, index).join("").length;
            const count = Math.max(0, letters - offset);
            return <p key={index} className="bio-scroll__text" data-writing={count < text.length || undefined}>
              <span className="bio-scroll__print">{text}</span>
              {count < text.length && <span aria-hidden="true" className="bio-scroll__ink">{text.slice(0, count)}</span>}
            </p>;
          })}
          <footer className="bio-scroll__footer"><Link href="/about" className="ink-link">Read Pascal’s story ↗</Link><Image src="/art/crest.webp" alt="" width={44} height={44} className="bio-scroll__crest" /></footer>
        </div><div className="bio-scroll__roller bio-scroll__roller--bottom" aria-hidden="true" /></div>
      </div>
    </section>
  );
}
