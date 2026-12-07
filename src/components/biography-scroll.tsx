"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const introduction = "I'm Pascal Stamatov, better known as Snupi. I stream from Sofia, Bulgaria, where you'll usually find me playing Zed in League of Legends or chasing a full combo in osu!standard. Double Time is where the beatmaps get interesting for me.";
const offStream = "Away from the stream, I write fiction and work on Pascal's Relativity, my independent research project. My book, The Valley of the Roses, begins in Sofia and follows a story that brings together autobiography, science, and cosmic horror.";
const biographyLength = introduction.length + offStream.length;

export function BiographyScroll() {
  const scroll = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const [letters, setLetters] = useState(biographyLength);

  useEffect(() => {
    const article = scroll.current;
    const heading = title.current;
    const track = roll.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!article || !heading || !track || motion.matches || !("IntersectionObserver" in window)) return;

    let frame = 0;
    article.dataset.scrollState = "folded";

    function startTyping() {
      cancelAnimationFrame(frame);
      const start = performance.now();
      function type(now: number) {
        const count = Math.min(biographyLength, Math.floor((now - start) / 16));
        setLetters(count);
        if (count < biographyLength) frame = requestAnimationFrame(type);
      }
      frame = requestAnimationFrame(type);
    }

    function finishUnrolling(event: TransitionEvent) {
      if (event.target === track && event.propertyName === "grid-template-rows" && article?.dataset.scrollState === "open") {
        startTyping();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (article.dataset.scrollState === "open") return;
        setLetters(0);
        article.dataset.scrollState = "open";
        // If focus already expanded the paper, there is no transition to finish.
        frame = requestAnimationFrame(() => {
          if (article.dataset.scrollState === "open" && track.getAnimations?.().length === 0) startTyping();
        });
      } else if (entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) {
        if (article.dataset.scrollState !== "open") return;
        cancelAnimationFrame(frame);
        article.dataset.scrollState = "closing";
      }
    }, { rootMargin: "0px 0px -120px 0px" });

    function stopForReducedMotion() {
      if (!motion.matches) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (article) delete article.dataset.scrollState;
      setLetters(biographyLength);
    }

    observer.observe(heading);
    track.addEventListener("transitionend", finishUnrolling);
    motion.addEventListener("change", stopForReducedMotion);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      track.removeEventListener("transitionend", finishUnrolling);
      motion.removeEventListener("change", stopForReducedMotion);
      delete article.dataset.scrollState;
    };
  }, []);

  const offStreamLetters = Math.max(0, letters - introduction.length);

  return (
    <section ref={scroll} id="story" className="shell scroll-chapter" aria-labelledby="story-title">
      <h2 ref={title} id="story-title">About Snupi</h2>
      <div className="bio-scroll">
        <div className="bio-scroll__roller bio-scroll__roller--top" aria-hidden="true" />
        <div ref={roll} className="bio-scroll__roll">
          <div className="bio-scroll__fold">
            <div className="bio-scroll__paper">
              <p className="sr-only">{introduction}</p>
              <p className="sr-only">{offStream}</p>
              <p className="bio-scroll__text" aria-hidden="true">
                {introduction.slice(0, letters)}<span className="bio-scroll__unwritten">{introduction.slice(letters)}</span>
              </p>
              <p className="bio-scroll__text" aria-hidden="true">
                {offStream.slice(0, offStreamLetters)}<span className="bio-scroll__unwritten">{offStream.slice(offStreamLetters)}</span>
              </p>
              <footer className="bio-scroll__footer">
                <Link href="/about" className="ink-link">Read Pascal&rsquo;s story <span aria-hidden="true">&#8599;</span></Link>
                <Image src="/art/crest.webp" alt="" width={44} height={44} className="bio-scroll__crest" />
              </footer>
            </div>
          </div>
        </div>
        <div className="bio-scroll__roller bio-scroll__roller--bottom" aria-hidden="true" />
      </div>
    </section>
  );
}
