import Link from "next/link";

import { channelDirectory, nav, site } from "@/content/site";

import { SnupiLogo } from "./brand";
import { LocalTime } from "./local-time";

export function SiteFooter() {
  return (
    <footer className="site-end">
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
