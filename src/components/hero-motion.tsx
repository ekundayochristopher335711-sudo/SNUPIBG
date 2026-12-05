"use client";

import { useState } from "react";

export function HeroMotion({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  const action = paused ? "Play hero animation" : "Pause hero animation";

  return (
    <section aria-labelledby="hero-title" className="stream-hero" data-anim-zone="" data-motion-paused={paused ? "" : undefined}>
      <div aria-hidden="true" className="stream-hero__art" />
      <div aria-hidden="true" className="stream-hero__weather" />
      <div aria-hidden="true" className="stream-hero__shade" />
      {children}
      <button type="button" className="stream-motion-toggle js-only" aria-label={action} title={action} onClick={() => setPaused((current) => !current)}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
          <path fill="currentColor" d={paused ? "M6 3.5 16 10 6 16.5Z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
        </svg>
      </button>
    </section>
  );
}
