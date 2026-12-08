"use client";

import { Words } from "@/components/language";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SnupiLogo } from "./brand";

const passages = [
  [".sigil", "Slash through the SNUPI_BG name to uncover the channel seals."],
  [".stream-hero", "The screening room is just down the path. You can watch Pascal play right here."],
  ["#story", "Take your time with this scroll. It tells the story of the player behind the mask."],
  ["#watch", "Pull up a seat. If the stream is quiet, there’s a saved run waiting beside the screen."],
  ["#arena", "Two disciplines share this courtyard. Choose the Rift for shadows or osu! for rhythm."],
  ["#observatory", "Curious how Pascal’s idea moves? Open the simulation and see it for yourself."],
  ["#book, .book-hero", "Touch the leather binding to see the cover Pascal chose for his book."],
  [".replay-library__heading", "Pick a run from the archive. Each one has its own rhythm."],
  ["[aria-labelledby='community-social']", "Between streams, the conversation carries on in Discord. Come say hello."],
  [".site-end", "At the gates already? The channel seals here lead back to Pascal."]
] as const;

type Hint = { text: string; corner: number };

function PassageGuide() {
  const [hint, setHint] = useState<Hint | null>(null);
  useEffect(() => {
    let delay = 0;
    let expiry = 0;
    let sequence = 0;
    let active: Element | undefined;
    const visible = new Set<Element>();
    const lines = new Map<Element, string>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      const next = visible.values().next().value;
      if (active === next) return;
      active = next;
      clearTimeout(delay);
      clearTimeout(expiry);
      setHint(null);
      if (!next) return;
      const text = lines.get(next)!;
      delay = window.setTimeout(() => {
        setHint({ text, corner: sequence++ % 4 });
        expiry = window.setTimeout(() => setHint(null), 10500);
      }, 1200);
    }, { rootMargin: "-40% 0px -40% 0px" });
    for (const [selector, line] of passages) {
      for (const element of document.querySelectorAll(selector)) {
        lines.set(element, line);
        observer.observe(element);
      }
    }
    return () => {
      observer.disconnect();
      clearTimeout(delay);
      clearTimeout(expiry);
    };
  }, []);
  return <aside aria-label="Citadel guide">
    {hint && <div className="solar-toast" data-corner={hint.corner}>
      <div className="guide-seal" aria-hidden="true"><SnupiLogo size={60} /></div>
      <div className="guide-bubble">
        <p role="status"><Words>{hint.text}</Words></p>
        <button type="button" aria-label="Dismiss guide hint" onClick={() => setHint(null)}>×</button>
      </div>
    </div>}
  </aside>;
}

export function SiteToast() {
  return <PassageGuide key={usePathname()} />;
}
