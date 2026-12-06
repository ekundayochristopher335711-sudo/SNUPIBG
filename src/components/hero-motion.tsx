"use client";

import { type PointerEvent, useState } from "react";

import { sfx } from "@/lib/sound";

function shiftArtwork(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || event.currentTarget.hasAttribute("data-motion-paused")) return;

  const hero = event.currentTarget;
  const bounds = hero.getBoundingClientRect();
  hero.style.setProperty("--hero-x", `${(event.clientX - bounds.left) / bounds.width * 2 - 1}`);
  hero.style.setProperty("--hero-y", `${(event.clientY - bounds.top) / bounds.height * 2 - 1}`);
}

function centerArtwork(hero: HTMLElement) {
  hero.style.removeProperty("--hero-x");
  hero.style.removeProperty("--hero-y");
}

export function HeroMotion({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  const action = paused ? "Play hero animation" : "Pause hero animation";

  return (
    <section
      aria-labelledby="hero-title"
      className="stream-hero"
      data-anim-zone=""
      data-motion-paused={paused ? "" : undefined}
      onPointerMove={shiftArtwork}
      onPointerLeave={(event) => centerArtwork(event.currentTarget)}
    >
      <div aria-hidden="true" className="stream-hero__art" />
      <div aria-hidden="true" className="stream-hero__weather" />
      <div aria-hidden="true" className="stream-hero__shade" />
      {children}
      <button type="button" className="stream-motion-toggle js-only" aria-label={action} title={action} onClick={(event) => {
        const hero = event.currentTarget.closest<HTMLElement>(".stream-hero");
        if (hero) centerArtwork(hero);
        sfx("click");
        setPaused((current) => !current);
      }}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
          <path fill="currentColor" d={paused ? "M6 3.5 16 10 6 16.5Z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
        </svg>
      </button>
    </section>
  );
}
