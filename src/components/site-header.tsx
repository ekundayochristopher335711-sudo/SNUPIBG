"use client";

import { selectLanguage, useLanguage, Words } from "@/components/language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { channels, nav } from "@/content/site";

import { SnupiLogo } from "./brand";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

const menuItems = [
  { href: "/", label: "Home" },
  { href: "/#story", label: "Chronicle" },
  { href: "/#watch", label: "Screening Room" },
  ...nav,
  { href: "/#observatory", label: "Observatory" },
];

export function SiteHeader() {
  const lang = useLanguage();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.close();
    const header = headerRef.current;
    const footer = document.querySelector(".site-end");
    let frame = 0;
    function sync() {
      frame = 0;
      if (!header) return;
      header.dataset.position = pathname === "/" && window.scrollY < 72 ? "landing" : "reading";
      header.hidden = !!footer && footer.getBoundingClientRect().top < innerHeight - 12;
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(sync); }
    sync();
    const observer = new IntersectionObserver(schedule);
    if (footer) observer.observe(footer);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [pathname]);

  return (
    <header ref={headerRef} data-position={pathname === "/" ? "landing" : "reading"} className="masthead scroll-dock">
      <div className="scroll-dock__rail">
        <Link href="/" className="masthead__brand" aria-label="Snupi BG home">
          <SnupiLogo size={34} />
        </Link>
        <button type="button" data-menu-open aria-label="Open directory" aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false" className="scroll-dock__directory">
          <span className="dock-reading-label"><Words>Directory</Words></span><span className="dock-landing-label"><Words>Explore SNUPI_BG</Words></span>
          <svg viewBox="0 0 22 18" width="20" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 4h18M7 9h13M2 14h18" /></svg>
        </button>
        <div className="masthead__tools">
          <SoundToggle className="masthead__icon" />
          <ThemeToggle className="masthead__icon" />
          <a className="masthead__watch" href={channels.twitch} target="_blank" rel="noreferrer">
            <span className="masthead__watch-mark" aria-hidden="true">▶</span> Twitch <span aria-hidden="true">↗</span><span className="sr-only"> <Words>(opens in a new tab)</Words></span>
          </a>
        </div>
      </div>

      <dialog ref={dialogRef} id="site-menu" aria-label="Site directory" className="nav-drawer scroll-directory">
        <div className="nav-drawer__inner">
          <div className="nav-drawer__header">
            <span><Words>Directory</Words></span>
            <button type="button" data-menu-close className="masthead__icon" aria-label="Close directory"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m5 5 14 14 M19 5 5 19" /></svg></button>
          </div>
          <nav aria-label="Main">
            <ul>
              {menuItems.map(({ href, label }) => (
                <li key={href}><Link href={href} data-menu-close aria-current={pathname === href ? "page" : undefined}><Words>{label}</Words><span aria-hidden="true">→</span></Link></li>
              ))}
            </ul>
          </nav>
          <div className="nav-drawer__actions">
            <button type="button" className="site-button site-button--outline" lang={lang === "bg" ? "en" : "bg"} onClick={() => selectLanguage(lang === "bg" ? "en" : "bg")}>{lang === "bg" ? "English" : "Български"}</button>
            <a className="site-button site-button--solid" href={channels.twitch} target="_blank" rel="noreferrer"><Words>Watch on Twitch</Words> <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
