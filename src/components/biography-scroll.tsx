"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const introduction = "I'm Pascal Stamatov, better known as Snupi. I stream from Sofia, Bulgaria, where you'll usually find me playing Zed in League of Legends or chasing a full combo in osu!standard. Double Time is where the beatmaps get interesting for me.";
const offStream = "Away from the stream, I write fiction and work on Pascal's Relativity, my independent research project. My book, The Valley of the Roses, begins in Sofia and follows a story that brings together autobiography, science, and cosmic horror.";
const biographyLength = introduction.length + offStream.length;
const INK_DELAY_MS = 230;
const INK_DURATION_MS = 3200;
const INK_STEP_MS = 34;

function InkParagraph({ text, letters }: { text: string; letters: number }) {
  const writing = letters < text.length;

  return (
    <p className="bio-scroll__text" data-writing={writing ? "" : undefined}>
      <span className="bio-scroll__print">{text}</span>
      {writing && (
        <span className="bio-scroll__ink" aria-hidden="true">
          {text.slice(0, letters)}<span className="bio-scroll__unwritten">{text.slice(letters)}</span>
        </span>
      )}
    </p>
  );
}

export function BiographyScroll() {
  const scroll = useRef<HTMLElement>(null);
  const parchment = useRef<HTMLDivElement>(null);
  const [letters, setLetters] = useState(biographyLength);

  useEffect(() => {
    const chapter = scroll.current;
    const paper = parchment.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!chapter || !paper || motion.matches || !("IntersectionObserver" in window)) return;
    // A direct jump or restored scroll position can already be showing the paper.
    if (paper.getBoundingClientRect().top < window.innerHeight) return;

    let frame = 0;
    let finished = false;

    const showFullText = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      delete chapter.dataset.scrollState;
      setLetters(biographyLength);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || finished) return;
      observer.disconnect();

      if (entry.boundingClientRect.top < 0) {
        showFullText();
        return;
      }

      setLetters(0);
      chapter.dataset.scrollState = "unrolling";

      const start = performance.now() + INK_DELAY_MS;
      let visibleLetters = 0;
      function writeInk(now: number) {
        const elapsed = Math.max(0, now - start);
        if (elapsed >= INK_DURATION_MS) {
          showFullText();
          return;
        }

        const step = Math.floor(elapsed / INK_STEP_MS) * INK_STEP_MS;
        const count = Math.floor(biographyLength * step / INK_DURATION_MS);
        if (count !== visibleLetters) {
          visibleLetters = count;
          setLetters(count);
        }
        frame = requestAnimationFrame(writeInk);
      }
      frame = requestAnimationFrame(writeInk);
    }, { rootMargin: "0px 0px -72px 0px" });

    function respectMotionPreference() {
      if (motion.matches) showFullText();
    }

    chapter.dataset.scrollState = "rolled";
    observer.observe(paper);
    chapter.addEventListener("focusin", showFullText);
    motion.addEventListener("change", respectMotionPreference);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      chapter.removeEventListener("focusin", showFullText);
      motion.removeEventListener("change", respectMotionPreference);
      delete chapter.dataset.scrollState;
    };
  }, []);

  return (
    <section ref={scroll} id="story" className="shell scroll-chapter" aria-labelledby="story-title">
      <h2 id="story-title">About Snupi</h2>
      <div ref={parchment} className="bio-scroll">
        <div className="bio-scroll__roller bio-scroll__roller--top" aria-hidden="true" />
        <div className="bio-scroll__roll">
          <div className="bio-scroll__paper">
            <InkParagraph text={introduction} letters={letters} />
            <InkParagraph text={offStream} letters={Math.max(0, letters - introduction.length)} />
            <footer className="bio-scroll__footer">
              <Link href="/about" className="ink-link">Read Pascal&rsquo;s story <span aria-hidden="true">&#8599;</span></Link>
              <Image src="/art/crest.webp" alt="" width={44} height={44} className="bio-scroll__crest" />
            </footer>
          </div>
          <div className="bio-scroll__roller bio-scroll__roller--bottom" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
