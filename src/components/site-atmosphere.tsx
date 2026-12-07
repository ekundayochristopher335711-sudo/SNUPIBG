"use client";

import { useEffect, useRef } from "react";

export function SiteAtmosphere() {
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = backdrop.current;
    if (!element) return;

    const pointerMotion = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const resetPointer = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      element.style.removeProperty("--atmosphere-x");
      element.style.removeProperty("--atmosphere-y");
    };

    const movePointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        element.style.setProperty("--atmosphere-x", String(pointerX));
        element.style.setProperty("--atmosphere-y", String(pointerY));
      });
    };

    function leaveWindow(event: PointerEvent) {
      if (!event.relatedTarget) resetPointer();
    }

    function detachPointer() {
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("blur", resetPointer);
      resetPointer();
    }

    function syncPointer() {
      if (pointerMotion.matches) {
        window.addEventListener("pointermove", movePointer, { passive: true });
        window.addEventListener("pointerout", leaveWindow, { passive: true });
        window.addEventListener("blur", resetPointer);
      } else {
        detachPointer();
      }
    }

    syncPointer();
    pointerMotion.addEventListener("change", syncPointer);

    return () => {
      pointerMotion.removeEventListener("change", syncPointer);
      detachPointer();
    };
  }, []);

  return (
    <div ref={backdrop} className="site-atmosphere" aria-hidden="true">
      <div className="site-atmosphere__forest" />
      <div className="site-atmosphere__mist" />
      <div className="site-atmosphere__motes" />
    </div>
  );
}
