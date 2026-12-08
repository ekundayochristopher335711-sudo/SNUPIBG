"use client";

import { useLanguage, Words } from "@/components/language";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sound";

const english = [
  "I’m Pascal Stamatov. On stream I’m Snupi, playing from Sofia, Bulgaria.",
  "In League of Legends I live in the mid lane as Zed. A shadow cast a moment earlier can become an escape or a killing blow. In osu!standard I chase full combos on Double Time and Hard Rock. The best runs are kept in the replay archive.",
  "When the stream ends, the other work begins. The Valley of the Roses starts in Sofia and reaches beyond the stars. Behind it is Pascal’s Relativity, my study of a universe inside a black hole. You can read it or explore it in the Observatory.",
];
const bulgarian = [
  "Казвам се Паскал Стаматов. В стрийма съм Snupi и играя от София, България.",
  "В League of Legends играя със Зед на средната линия. Сянка, оставена преди миг, може да ми помогне да избягам или да нанеса решаващия удар. В osu!standard преследвам пълни комбота с Double Time и Hard Rock. Най-добрите изпълнения са в архива.",
  "Когато стриймът свърши, започва другата ми работа. „Долината на розите“ започва в София и стига отвъд звездите. Зад нея стои „Относителността на Паскал“, моето изследване на вселена в черна дупка. Можеш да го прочетеш или да го разгледаш в Обсерваторията.",
];

export function BiographyScroll() {
  const paragraphs = useLanguage() === "bg" ? bulgarian : english;
  const length = paragraphs.join("").length;
  const scroll = useRef<HTMLElement>(null);
  const [letters, setLetters] = useState(length);
  useEffect(() => {
    const chapter = scroll.current;
    if (!chapter) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let progress = chapter.getBoundingClientRect().top >= innerHeight ? 0 : 1;
    let target = progress;
    let ink = 0;
    let last = performance.now();
    function paint(now: number) {
      frame = 0;
      if (!chapter) return;
      const dt = Math.min(80, now - last);
      last = now;
      const distance = target - progress;
      progress += Math.sign(distance) * Math.min(Math.abs(distance), dt / 2400);
      chapter.style.setProperty("--unrolled", String(progress));
      if (progress <= .005) ink = 0;
      else if (target > .05 && progress > .08) ink = Math.min(length, ink + dt / 14);
      setLetters(Math.floor(ink));
      if (Math.abs(target - progress) > .0001 || (target > .08 && ink < length)) frame = requestAnimationFrame(paint);
    }
    function measure() {
      if (!chapter) return;
      const {top, bottom} = chapter.getBoundingClientRect();
      const instant = motion.matches || chapter.contains(document.activeElement);
      const next = instant ? 1 : Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight * .9), bottom / (innerHeight * .7)));
      if (!target && next > 0 && !instant) sfx("parchment");
      target = next;
      if (instant) { ink = length; progress = 1; }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(paint); }
    }
    const schedule = measure;
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    chapter.addEventListener("focusin", measure);
    chapter.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      chapter.removeEventListener("focusin", measure);
      chapter.removeEventListener("focusout", schedule);
    };
  }, [length]);
  return (
    <section ref={scroll} id="story" className="shell scroll-chapter" aria-labelledby="story-title">
      <h2 id="story-title"><Words>About Snupi</Words></h2>
      <div className="bio-scroll">
        <div className="bio-scroll__roller bio-scroll__roller--top" aria-hidden="true" />
        <div className="bio-scroll__roll"><div className="bio-scroll__paper">
          {paragraphs.map((text, index) => {
            const offset = paragraphs.slice(0, index).join("").length;
            const count = Math.max(0, letters - offset);
            return <p key={index} className="bio-scroll__text" data-writing={count < text.length || undefined}>
              <span className="bio-scroll__print">{text}</span>
              {count < text.length && <span aria-hidden="true" className="bio-scroll__ink">{text.slice(0, count)}<span className="bio-scroll__unwritten">{text.slice(count)}</span></span>}
            </p>;
          })}
          <footer className="bio-scroll__footer"><Link href="/about" className="ink-link"><Words>Read Pascal’s story ↗</Words></Link><Image src="/art/crest.webp" alt="" width={44} height={44} className="bio-scroll__crest" /></footer>
        </div><div className="bio-scroll__roller bio-scroll__roller--bottom" aria-hidden="true" /></div>
      </div>
    </section>
  );
}
