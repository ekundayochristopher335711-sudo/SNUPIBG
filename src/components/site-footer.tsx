import Link from "next/link";

import { channelDirectory, nav, site } from "@/content/site";

import { SnupiLogo } from "./brand";
import { LocalTime } from "./local-time";

function MinionPatrol() {
  return (
    <div className="minion-patrol" aria-hidden="true" data-chronicle="">
      <div className="minion-patrol__party">
        {["crimson", "gold", "jade", "violet"].map((cloak) => (
          <svg key={cloak} className="minion" data-cloak={cloak} viewBox="0 0 32 32" shapeRendering="crispEdges" focusable="false">
            <ellipse cx="16" cy="29" rx="12" ry="2" fill="#0b0908" opacity=".4" />
            <g className="minion__body">
              <path fill="#201820" d="M6 15h2V9h3V6h5V3h7v3h-2v4h3v5h2v6h-3v5H7v-4H4v-4h2z" />
              <path fill="var(--cloak)" d="M7 17h3v-6h3V8h4V5h4v2h-2v4h3v4h-7v3h-4v4h11v3H8v-4H6v-3h1z" />
              <path className="minion__hood" fill="var(--stitch)" d="M9 14h2v-3h3V9h3V7h2v2h-1v2h-3v2h-4v2H9zm-1 8h4v2H8z" />
              <path fill="#ffe6a1" d="M16 15h2v2h-2zm5-1h2v2h-2z" />
              <path fill="#816347" d="M25 12h2v15h-2z" /><path fill="var(--stitch)" d="M24 10h4v4h-4z" />
              <path fill="var(--cloak)" d="M20 18h3v2h3v3h-5z" />
            </g>
            <path className="minion__boot minion__boot--back" fill="#705343" d="M9 25h5v3h2v1H8v-2h1z" />
            <path className="minion__boot" fill="#ac8052" d="M17 25h4v2h3v2h-7z" />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-end">
      <MinionPatrol />
      <div className="shell site-end__inner">
        <div>
          <Link href="/" className="masthead__brand" aria-label="Snupi BG home"><SnupiLogo size={42} /> <span>{site.brand}</span></Link>
          <p className="mt-3 text-sm text-fg-muted">{site.location} · <LocalTime /></p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {nav.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
            <li><Link href="/lab">Lab</Link></li>
          </ul>
        </nav>
        <ul aria-label="Channels">
          {Object.values(channelDirectory).map(({ href, name }) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{name} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>
      </div>
    </footer>
  );
}
