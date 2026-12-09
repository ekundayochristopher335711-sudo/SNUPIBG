"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { selectLanguage, type Language } from "@/components/language";
import { setSound, sfx } from "@/lib/sound";

const SEEN = "snupi-entrance-v1";
type Stage = "language" | "sound" | "opening" | "done";

function Guardian({ side, selected, onClick }: { side: Language; selected: boolean; onClick: () => void }) {
  const bg = side === "bg";
  return (
    <button type="button" className={`entrance__guardian entrance__guardian--${side}${selected ? " is-selected" : ""}`} onClick={onClick} lang={bg ? "bg" : "en"}>
      <span className="entrance__guardian-art" aria-hidden="true">
        <span className="entrance__guardian-halo" />
        <span className="entrance__guardian-spear" />
        <span className="entrance__guardian-head" />
        <span className="entrance__guardian-mask" />
        <span className="entrance__guardian-body" />
        <span className="entrance__guardian-cloak" />
      </span>
      <span className="entrance__guardian-name">{bg ? "Български" : "English"}</span>
      <span className="entrance__guardian-greeting">{bg ? "Добре дошъл, пътнико" : "Welcome, traveler"}</span>
    </button>
  );
}

export function Entrance() {
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("language");
  const [language, setLanguage] = useState<Language | null>(null);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (pathname !== "/") { setStage("done"); return; }
    try { if (localStorage.getItem(SEEN) === "yes") { setStage("done"); return; } } catch {}
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; if (timer.current) clearTimeout(timer.current); };
  }, [pathname]);

  useEffect(() => {
    if (stage !== "done") return;
    document.body.style.overflow = "";
  }, [stage]);

  function finish() {
    try { localStorage.setItem(SEEN, "yes"); } catch {}
    setStage("done");
  }

  function chooseLanguage(next: Language) {
    selectLanguage(next);
    setLanguage(next);
    setStage("sound");
  }

  function enter(withSound: boolean) {
    // This click is the browser's user gesture that permits the audio context.
    setSound(withSound);
    if (withSound) sfx("parchment");
    setStage("opening");
    timer.current = setTimeout(finish, reduced ? 350 : 2100);
  }

  function skip() {
    if (!language) selectLanguage("en");
    setSound(false);
    if (timer.current) clearTimeout(timer.current);
    finish();
  }

  if (pathname !== "/" || stage === "done") return null;
  const bg = language === "bg";
  return (
    <div className={`entrance entrance--${stage}`} role="dialog" aria-modal="true" aria-label="Welcome to SNUPI_BG" data-entrance>
      <div className="entrance__landscape" aria-hidden="true" />
      <div className="entrance__veil" aria-hidden="true" />
      <div className="entrance__gate" aria-hidden="true">
        <span className="entrance__gate-top" />
        <span className="entrance__gate-left"><i /></span>
        <span className="entrance__gate-right"><i /></span>
        <span className="entrance__gate-seal">✥</span>
      </div>
      <div className="entrance__content">
        <div className="entrance__eyebrow"><span /> SNUPI_BG <span /> THE IMPERIAL GATE <span /></div>
        <h1>{stage === "language" ? "The gate awaits you." : stage === "sound" ? (bg ? "Портата те познава." : "The gate knows your voice.") : bg ? "Портите се отварят." : "The gates are opening."}</h1>
        <p className="entrance__prompt">{stage === "language" ? "Two guardians stand watch. Choose the language of your journey." : bg ? "Как искаш да влезеш?" : "How would you like to enter?"}</p>
        <div className="entrance__choices" aria-live="polite">
          {stage === "language" ? (
            <><Guardian side="en" selected={false} onClick={() => chooseLanguage("en")} /><Guardian side="bg" selected={false} onClick={() => chooseLanguage("bg")} /></>
          ) : (
            <>
              <Guardian side="en" selected={language === "en"} onClick={() => chooseLanguage("en")} />
              <div className="entrance__sound-choice">
                <p>{bg ? "Искаш ли звук по време на пътешествието?" : "Let the courtyard sound accompany you?"}</p>
                <button type="button" className="entrance__enter" onClick={() => enter(true)} disabled={stage === "opening"}>{bg ? "Влез със звук" : "Enter with sound"} <span aria-hidden="true">↗</span></button>
                <button type="button" className="entrance__quiet" onClick={() => enter(false)} disabled={stage === "opening"}>{bg ? "Влез тихо" : "Enter quietly"}</button>
                <small>{bg ? "Можеш да промениш това по-късно." : "You can change this at any time."}</small>
              </div>
              <Guardian side="bg" selected={language === "bg"} onClick={() => chooseLanguage("bg")} />
            </>
          )}
        </div>
      </div>
      <button type="button" className="entrance__skip" onClick={skip}>{bg ? "Пропусни интрото" : "Skip intro"} <span aria-hidden="true">→</span></button>
      <p className="entrance__folio" aria-hidden="true">A WORLD BEYOND THE GATE <span>✦</span> SOFIA · BULGARIA</p>
    </div>
  );
}
