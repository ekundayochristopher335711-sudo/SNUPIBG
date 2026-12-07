"use client";

import type { PointerEvent } from "react";

function shiftArtwork(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;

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
  return (
    <section
      aria-labelledby="hero-title"
      className="stream-hero"
      data-anim-zone=""
      onPointerMove={shiftArtwork}
      onPointerLeave={(event) => centerArtwork(event.currentTarget)}
    >
      <div aria-hidden="true" className="stream-hero__art" />
      <div aria-hidden="true" className="stream-hero__weather">
        <div className="stream-hero__mist" />
      </div>
      <div aria-hidden="true" className="stream-hero__shade" />
      {children}
    </section>
  );
}
