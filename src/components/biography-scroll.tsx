"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const biography = "From Sofia, Pascal Stamatov streams Zed on the Rift and chases full combos in osu!. Away from the stream, he writes fiction and develops Pascal’s Relativity, his independent research project.";

export function BiographyScroll() {
  const scroll = useRef<HTMLElement>(null);
  const [letters, setLetters] = useState(biography.length);

  useEffect(() => {
    const article = scroll.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!article || motion.matches || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now() + 180;
      const type = (now: number) => {
        const count = Math.min(biography.length, Math.max(0, Math.floor((now - start) / 13)));
        setLetters(count);
        if (count < biography.length) frame = requestAnimationFrame(type);
      };
      frame = requestAnimationFrame(type);
    }, { threshold: 0.22 });
    const stop = () => {
      if (!motion.matches) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      setLetters(biography.length);
    };
    observer.observe(article);
    motion.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", stop);
    };
  }, []);

  return (
    <section ref={scroll} id="story" className="shell scroll-chapter" aria-labelledby="story-title" data-chronicle="">
      <div className="bio-scroll">
        <div className="bio-scroll__paper">
          <div className="bio-scroll__seal" aria-hidden="true">S</div>
          <div>
            <h2 id="story-title">The Shadow Chronicle</h2>
            <p className="sr-only">{biography}</p>
            <p className="bio-scroll__text" aria-hidden="true">{biography.slice(0, letters)}<span className="bio-scroll__unwritten">{biography.slice(letters)}</span></p>
            <Link href="/about" className="ink-link">Read Pascal’s story <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
