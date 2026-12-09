"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { selectLanguage, type Language } from "@/components/language";
import { setSound, sfx } from "@/lib/sound";

type Stage = "language" | "sound" | "opening" | "done";

function Guardian({ side, onClick }: { side: Language; onClick: () => void }) {
  const bg = side === "bg";
  return (
    <button type="button" className={`entrance__guardian entrance__guardian--${side}`} onClick={onClick} lang={bg ? "bg" : "en"}>
      <span className="entrance__guardian-question">{bg ? "Добре дошъл, пътнико. Да говорим ли на български?" : "Welcome, traveler. Shall we speak in English?"}</span>
      <span className="entrance__guardian-name">{bg ? "Избери български →" : "Choose English →"}</span>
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
    setSound(false);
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
    timer.current = setTimeout(finish, reduced ? 350 : 3400);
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
      <div className="entrance__scene" aria-hidden="true" />
      <div className="entrance__door entrance__door--left" aria-hidden="true"><span className="entrance__door-art" /></div>
      <div className="entrance__door entrance__door--right" aria-hidden="true"><span className="entrance__door-art" /></div>
      <div className="entrance__veil" aria-hidden="true" />
      <div className="entrance__content">
        <div className="entrance__eyebrow"><span /> SNUPI_BG <span /> THE IMPERIAL GATE <span /></div>
        <h1>{stage === "language" ? "The gate awaits you." : stage === "sound" ? (bg ? "Добре дошъл, пътнико." : "Welcome, traveler.") : bg ? "Портите се отварят." : "The gates are opening."}</h1>
        <p className="entrance__prompt">{stage === "language" ? "The guardians await your answer." : ""}</p>
        <div className="entrance__choices" aria-live="polite">
          {stage === "language" ? <>
            <Guardian side="en" onClick={() => chooseLanguage("en")} />
            <Guardian side="bg" onClick={() => chooseLanguage("bg")} />
          </> : <div className={`entrance__sound-choice entrance__sound-choice--${language}`} lang={bg ? "bg" : "en"}>
            <p>{bg ? "Пътнико, искаш ли да чуеш звуците на двореца?" : "Traveler, shall the sounds of the courtyard follow you?"}</p>
            <div className="entrance__sound-actions">
              <button type="button" className="entrance__enter" onClick={() => enter(true)} disabled={stage === "opening"}>{bg ? "Влез със звук" : "Enter with sound"} <span aria-hidden="true">↗</span></button>
              <button type="button" className="entrance__quiet" onClick={() => enter(false)} disabled={stage === "opening"}>{bg ? "Влез тихо" : "Enter quietly"}</button>
            </div>
            <small>{bg ? "Можеш да промениш това по-късно." : "You can change this at any time."}</small>
            <button type="button" className="entrance__back" onClick={() => setStage("language")} disabled={stage === "opening"}>{bg ? "← Смени езика" : "← Change language"}</button>
          </div>}
        </div>
      </div>
      <button type="button" className="entrance__skip" onClick={skip}>{bg ? "Пропусни интрото" : "Skip intro"} <span aria-hidden="true">→</span></button>
      <p className="entrance__folio" aria-hidden="true">A WORLD BEYOND THE GATE <span>✦</span> SOFIA · BULGARIA</p>
    </div>
  );
}
