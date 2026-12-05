"use client";

import { useState } from "react";

import InkRidges from "@/components/ui/ink-ridges";

const settings = {
  layers: 4,
  seed: 7,
  horizon: 0.62,
  mist: 0.6,
  drift: 0.05,
  parallax: 0.03,
  paintIn: 2600,
  sun: true,
  sunColor: "#b5402a",
  scrollDepth: 0.35,
  glow: 0.45,
  clouds: 0.35,
  birds: 5,
  birdsEvery: 14,
  grain: 0.3,
};

export function InkRidgesDemo() {
  const [seed, setSeed] = useState(settings.seed);
  const [paused, setPaused] = useState(false);

  return (
    <>
      <InkRidges
        {...settings}
        seed={seed}
        paused={paused}
        dprCap={1}
        label="An ink landscape of layered mountain ridges in mist"
        className="ridge-demo min-h-[max(29rem,67svh)] w-full bg-background"
      >
        <div className="shell py-8 md:py-14">
          <p aria-live="polite" className="label mb-3">Seed {seed}</p>
          <h1 className="page-title max-w-xl">Mountains, painted in place.</h1>
          <p className="mt-5 max-w-sm text-sm text-muted-foreground">
            Paint another range to see a new set of ridges. Move your pointer or scroll to see the landscape shift.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" id="paint-another-range" onClick={() => setSeed((current) => current + 1)} className="site-button site-button--solid">
              Paint another range
            </button>
            <button type="button" onClick={() => setPaused((current) => !current)} className="site-button site-button--outline bg-background">
              {paused ? "Resume animation" : "Pause animation"}
            </button>
          </div>
        </div>
      </InkRidges>
      <section className="shell stream-section">
        <h2 className="section-title">How the landscape is painted</h2>
        <p className="mt-4 max-w-2xl text-fg-muted">
          The shader brushes each ridge in from the left, starting with the farthest. Ink thins down each slope and mist drifts between the ridges.
          The scene follows your theme and settles into a finished still frame when reduced motion is enabled.
        </p>
      </section>
    </>
  );
}
