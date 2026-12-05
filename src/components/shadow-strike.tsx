"use client";

import { useEffect, useRef } from "react";

import { sfx } from "@/lib/sound";

const MAX_STRIKES = 4;
const INTERACTIVE = [
  "a", "button", "input", "textarea", "select", "label", "summary",
  "dialog", "video", "iframe", "canvas", "[contenteditable]",
  "[role=button]", "[role=link]", "[role=tab]", "[role=slider]",
  "[role=dialog]", "[data-drag]",
].join(", ");

/** A short, decorative trail at the point where a visitor clicks or taps. */
export function ShadowStrike() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clearWhenReduced = () => {
      if (motion.matches) layer.replaceChildren();
    };

    const strike = (event: MouseEvent) => {
      if (
        motion.matches ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.detail === 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) return;

      if (!(event.target instanceof Element) || event.target.closest(INTERACTIVE)) return;
      if (window.getSelection()?.toString().trim()) return;

      while (layer.childElementCount >= MAX_STRIKES) layer.firstElementChild?.remove();

      const echo = document.createElement("span");
      echo.className = "shadow-strike";
      echo.dataset.edge = event.clientX < window.innerWidth / 2 ? "left" : "right";
      echo.style.left = `${event.clientX}px`;
      echo.style.top = `${event.clientY}px`;
      echo.addEventListener("animationend", (animation) => {
        if (animation.animationName === "shadow-strike-fade") echo.remove();
      });

      layer.append(echo);
      sfx("whoosh");
    };

    document.addEventListener("click", strike);
    motion.addEventListener("change", clearWhenReduced);
    return () => {
      document.removeEventListener("click", strike);
      motion.removeEventListener("change", clearWhenReduced);
      layer.replaceChildren();
    };
  }, []);

  return <div ref={layerRef} className="shadow-strikes" aria-hidden="true" />;
}
