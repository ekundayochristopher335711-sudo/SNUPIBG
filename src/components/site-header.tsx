"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { channels, nav } from "@/content/site";

import { SnupiLogo } from "./brand";
import { openCommandMenu } from "./command-menu";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

const menuItems = [{ href: "/", label: "Home" }, ...nav];

export function SiteHeader() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  return (
    <header className="masthead">
      <div className="shell masthead__inner">
        <Link href="/" className="masthead__brand" aria-label="Snupi BG home">
          <SnupiLogo size={42} />
          <span>SNUPI<span className="masthead__suffix">_BG</span></span>
        </Link>

        <nav aria-label="Main" className="masthead__nav">
          <ul>
            {nav.map(({ href, label }) => (
              <li key={href}><Link href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="masthead__tools">
          <button type="button" onClick={openCommandMenu} title="Search (Ctrl+K or ⌘K)" aria-label="Search the site" className="masthead__icon masthead__search">
            <svg viewBox="0 0 20 20" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8.5" cy="8.5" r="5.25" />
              <path d="m12.5 12.5 4 4" strokeLinecap="round" />
            </svg>
          </button>
          <SoundToggle className="masthead__icon" />
          <ThemeToggle className="masthead__icon" />
          <button type="button" data-menu-open aria-label="Menu" aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false" className="masthead__icon masthead__menu">
            <svg viewBox="0 0 20 20" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M3 6h14M3 10h14M3 14h14" />
            </svg>
          </button>
          <a className="masthead__watch" href={channels.twitch} target="_blank" rel="noreferrer">
            <span className="masthead__watch-mark" aria-hidden="true">▶</span> Twitch <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <dialog ref={dialogRef} id="site-menu" aria-label="Site menu" className="nav-drawer">
        <div className="nav-drawer__inner">
          <div className="nav-drawer__header">
            <span>Menu</span>
            <button type="button" data-menu-close className="masthead__icon" aria-label="Close menu">×</button>
          </div>
          <nav aria-label="Mobile">
            <ul>
              {menuItems.map(({ href, label }) => (
                <li key={href}><Link href={href} data-menu-close aria-current={pathname === href ? "page" : undefined}>{label}<span aria-hidden="true">→</span></Link></li>
              ))}
            </ul>
          </nav>
          <div className="nav-drawer__actions">
            <button type="button" className="site-button site-button--outline" data-menu-close onClick={openCommandMenu}>Search</button>
            <a className="site-button site-button--solid" href={channels.twitch} target="_blank" rel="noreferrer">Watch on Twitch <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
