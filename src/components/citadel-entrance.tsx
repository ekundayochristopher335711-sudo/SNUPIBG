"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { selectLanguage, useLanguage, type Language } from "./language";
import { setSound, sfx } from "@/lib/sound";
import { SnupiLogo } from "./brand";

const labels = {
  en: { title: "The Citadel", language: "Language", sound: "Sound", on: "On", off: "Off", enter: "Enter the citadel", skip: "Skip intro", siege: "At the gates", impact: "Strike", gate: "The gate gives way" },
  bg: { title: "Цитаделата", language: "Език", sound: "Звук", on: "Вкл.", off: "Изкл.", enter: "Влез в цитаделата", skip: "Пропусни интрото", siege: "Пред портите", impact: "Удар", gate: "Портата се отваря" },
};
let enteredThisTab = false;
export function CitadelEntrance() {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useLanguage();
  const [choice, choose] = useState<Language | null>(null);
  const lang = choice ?? current;
  const copy = labels[lang];
  const [audio, setAudio] = useState(false);
  const [stage, setStage] = useState<"ready" | "march" | "break">("ready");
  const [hit, setHit] = useState(0);
  const timers = useRef<number[]>([]);

  useLayoutEffect(() => {
    const gate = dialog.current;
    if (!gate) return;
    try { if (location.hash || enteredThisTab || sessionStorage.getItem("snupi-entered")) { gate.close(); return; } } catch { if (location.hash || enteredThisTab) { gate.close(); return; } }
    gate.close();
    gate.showModal();
    return () => {
      gate.close();
      timers.current.forEach(clearTimeout);
    };
  }, []);

  function finish() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    enteredThisTab = true;
    try { sessionStorage.setItem("snupi-entered", "1"); } catch {}
    dialog.current?.close();
    document.getElementById("main")?.focus({preventScroll:true});
    window.dispatchEvent(new Event("snupi:entered"));
  }

  useEffect(() => {
    if (stage !== "march") return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const interrupt = () => { if (motion.matches || document.hidden) finish(); };
    motion.addEventListener("change", interrupt);
    document.addEventListener("visibilitychange", interrupt);
    return () => {
      motion.removeEventListener("change", interrupt);
      document.removeEventListener("visibilitychange", interrupt);
    };
  }, [stage]);

  function apply() {
    selectLanguage(lang);
    setSound(audio);
  }
  function start() {
    if (stage !== "ready") return;
    apply();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setStage("march");
    dialog.current?.querySelector<HTMLButtonElement>(".entry-skip")?.focus();
    for (let n = 1; n <= 5; n++) {
      timers.current.push(window.setTimeout(() => {
        setHit(n);
        sfx(n === 5 ? "breach" : "gate-hit");
        if (n === 5) setStage("break");
      }, 790 + (n - 1) * 680));
    }
    timers.current.push(window.setTimeout(finish, 4650));
  }
  function skip() { if (stage === "ready") apply(); finish(); }

  return <dialog open ref={dialog} className="citadel-entry" data-stage={stage} lang={lang}
    aria-labelledby="gate-name" onCancel={event => { event.preventDefault(); skip(); }}>
    <div className="entry-panorama" aria-hidden="true">
      <div className="entry-print" data-hit={hit || undefined} key={hit}>
        {[0,1,2,3,4,5].map(i => <div className="entry-fragment" key={i} />)}
      </div>
      {stage !== "ready" && <div className="entry-march"><div className="entry-squad" /></div>}
    </div>
    <div className="entry-mast"><SnupiLogo size={38} /><span>SNUPI_BG</span></div>
    <button type="button" className="entry-skip" onClick={skip}>{copy.skip} <span aria-hidden="true">↗</span></button>
    <div className="entry-layout" inert={stage !== "ready"}>
      <h2 id="gate-name">{copy.title}</h2>
      <form onSubmit={event => {event.preventDefault();start();}} className="entry-choices">
        <fieldset><legend>{copy.language}</legend><div>
          {(["en","bg"] as const).map(value => <label key={value} lang={value}><input type="radio" name="entrance-language" checked={lang === value} onChange={() => choose(value)} /><span>{value === "en" ? "English" : "Български"}</span></label>)}
        </div></fieldset>
        <fieldset><legend>{copy.sound}</legend><div>
          {[false,true].map(value => <label key={String(value)}><input type="radio" name="entrance-sound" checked={audio === value} onChange={() => setAudio(value)} /><span>{value ? copy.on : copy.off}</span></label>)}
        </div></fieldset>
        <button className="entry-start" type="submit">{copy.enter} <span aria-hidden="true">⟶</span></button>
      </form>
    </div>
    {stage !== "ready" && <div className="entry-count" role="status" aria-live="polite" aria-atomic="true">{hit === 5 ? copy.gate : hit ? copy.impact + " " + hit + " / 5" : copy.siege}</div>}
  </dialog>;
}
