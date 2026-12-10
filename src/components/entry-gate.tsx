"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { selectLanguage, useLanguage } from "@/components/language";
import { InkwellScrollComic } from "@/components/ui/inkwell-scroll-comic";
import { setSound, sfx, useSound } from "@/lib/sound";

const copy = {
  en: {
    welcome: "Welcome to SNUPIBG",
    intro: "Choose your language and sound, then press Start to watch the story.",
    language: "Language",
    sound: "Sound",
    on: "On",
    off: "Off",
    skip: "Skip intro",
    start: "Start the story",
    playing: "Story playing…",
    captions: [
      "A world waits beyond the gate.",
      "One step begins the story.",
      "The shadows have their own rhythm.",
      "Between games, stories, and discoveries, there is more to explore.",
      "Follow the path through the citadel.",
      "Your next chapter begins here.",
    ],
  },
  bg: {
    welcome: "Добре дошли в SNUPIBG",
    intro: "Изберете език и звук, преди да влезете в сайта.",
    language: "Език",
    sound: "Звук",
    on: "Включен",
    off: "Изключен",
    skip: "Пропусни интрото",
    start: "Започнете историята",
    playing: "Историята се възпроизвежда…",
    captions: [
      "Отвъд портата ви очаква цял свят.",
      "Историята започва с една стъпка.",
      "Сенките имат свой собствен ритъм.",
      "Между игрите, историите и откритията има още много за разглеждане.",
      "Следвайте пътя през крепостта.",
      "Следващата глава започва тук.",
    ],
  },
} as const;

export function EntryGate() {
  const [active, setActive] = useState(true);
  const [playing, setPlaying] = useState(false);
  const gateRef = useRef<HTMLElement>(null);
  const revealFrame = useRef(0);
  const revealTimer = useRef(0);
  const revealStarted = useRef(false);
  const language = useLanguage();
  const soundOn = useSound();
  const text = copy[language];

  useEffect(() => {
    if (!active) return;
    const site = document.getElementById("site-shell");
    const previousOverflow = document.body.style.overflow;
    if (location.pathname === "/") {
      const previousBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = previousBehavior;
    }
    if (site) site.inert = true;
    document.body.style.overflow = "hidden";
    return () => {
      if (site) site.inert = false;
      document.body.style.overflow = previousOverflow;
    };
  }, [active]);

  const enter = useCallback(() => {
    cancelAnimationFrame(revealFrame.current);
    window.clearTimeout(revealTimer.current);
    const site = document.getElementById("site-shell");
    if (site) {
      site.style.transform = "";
      site.style.transformOrigin = "";
      site.style.filter = "";
      site.style.willChange = "";
    }
    setActive(false);
    requestAnimationFrame(() => document.getElementById("main")?.focus());
  }, []);

  const revealSite = useCallback(() => {
    if (revealStarted.current) return;
    revealStarted.current = true;
    const gate = gateRef.current;
    if (!gate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enter();
      return;
    }

    sfx("whoosh");
    const disc = gate.querySelector<HTMLElement>(".isc-disc")?.getBoundingClientRect();
    const x = disc && disc.width > 0 ? disc.left + disc.width / 2 : window.innerWidth / 2;
    const y = disc && disc.height > 0 ? disc.top + disc.height / 2 : window.innerHeight * 0.4;
    const site = document.getElementById("site-shell");
    if (site) {
      site.style.transformOrigin = `${x}px ${y}px`;
      site.style.willChange = "transform, filter";
    }
    gate.style.pointerEvents = "none";
    const radius = Math.max(
      Math.hypot(x, y), Math.hypot(window.innerWidth - x, y),
      Math.hypot(x, window.innerHeight - y),
      Math.hypot(window.innerWidth - x, window.innerHeight - y),
    ) + 8;
    const started = performance.now();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      sfx("dawn");
      enter();
    };
    revealTimer.current = window.setTimeout(finish, 2800);
    const animate = (now: number) => {
      const t = Math.min((now - started) / 1600, 1);
      const eased = t * t * (3 - 2 * t);
      const size = radius * eased;
      const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${Math.max(0, size - 12)}px, black ${size + 12}px)`;
      gate.style.maskImage = mask;
      gate.style.setProperty("-webkit-mask-image", mask);
      if (site) {
        site.style.transform = `scale(${(0.72 + 0.28 * eased).toFixed(4)})`;
        site.style.filter = `blur(${(4 * (1 - eased)).toFixed(2)}px)`;
      }
      if (t < 1) revealFrame.current = requestAnimationFrame(animate);
      else finish();
    };
    revealFrame.current = requestAnimationFrame(animate);
  }, [enter]);

  useEffect(() => () => {
    cancelAnimationFrame(revealFrame.current);
    window.clearTimeout(revealTimer.current);
  }, []);

  function startStory() {
    sfx("parchment");
    setPlaying(true);
  }

  if (!active) return null;

  return (
    <section ref={gateRef} className="entry-gate" role="dialog" aria-modal="true" aria-labelledby="entry-title">
      <div className="entry-gate__comic">
        <InkwellScrollComic
          height="100%"
          name="SNUPI BG"
          captions={text.captions}
          cta={{ label: text.skip, onClick: revealSite }}
          play={playing}
          onComplete={revealSite}
        />
      </div>
      <div className="entry-gate__settings" id="entry-controls">
        <div className="entry-gate__intro">
          <h1 id="entry-title">{text.welcome}</h1>
          <p>{text.intro}</p>
        </div>
        <div className="entry-gate__choices">
          <fieldset className="entry-gate__choice">
            <legend>{text.language}</legend>
            <button type="button" aria-pressed={language === "en"} onClick={() => selectLanguage("en")}>English</button>
            <button type="button" aria-pressed={language === "bg"} onClick={() => selectLanguage("bg")} lang="bg">Български</button>
          </fieldset>
          <fieldset className="entry-gate__choice">
            <legend>{text.sound}</legend>
            <button type="button" aria-pressed={soundOn} onClick={() => setSound(true)}>{text.on}</button>
            <button type="button" aria-pressed={!soundOn} onClick={() => setSound(false)}>{text.off}</button>
          </fieldset>
        </div>
        <button type="button" className="entry-gate__enter" onClick={startStory} disabled={playing}>{playing ? text.playing : text.start} <span aria-hidden="true">→</span></button>
      </div>
    </section>
  );
}
