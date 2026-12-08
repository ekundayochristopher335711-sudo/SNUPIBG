import Link from "next/link";

import { channelDirectory, nav, site } from "@/content/site";

import { SnupiLogo } from "./brand";
import { LocalTime } from "./local-time";

import InkRidges from "./ui/ink-ridges";
import { ChannelMark } from "./channel-mark";

function MinionPatrol() {
  return (
    <div className="wardens" aria-hidden="true">
      {["crimson","amber","jade","violet"].map((cloak) => <div className="warden" key={cloak} data-cloak={cloak}>
        <div className="warden__body">
          {["hood","coat","boot-left","boot-right"].map(part => <div key={part} className={"warden__solid " + part}>
            {[0,1,2,3,4,5].map(face => <i key={face} style={{transform: `rotateY(${face * 60}deg) translateZ(var(--radius))`}} />)}
          </div>)}
        </div>
      </div>)}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-end">
      <InkRidges className="ridge-community footer-landscape" seed={18} horizon={.57} sunPosition={[.8,.76]} sunColor="#ae4635" drift={.012} paintIn={2800} birds={0} scrollDepth={0} dprCap={1.5}>
      <MinionPatrol />
      <div className="shell site-end__inner">
        <div>
          <Link href="/" className="masthead__brand" aria-label="Snupi BG home"><SnupiLogo size={42} /> <span>{site.brand}</span></Link>
          <p className="mt-3 text-sm text-fg-muted">{site.location} · <LocalTime /></p>
        </div>
        <nav aria-label="Footer"><h2 className="footer-label">Explore</h2>
          <ul>
            {nav.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </nav>
        <div className="footer-channels"><h2 className="footer-label">Find Snupi</h2><ul aria-label="Channels">
          {(Object.keys(channelDirectory) as (keyof typeof channelDirectory)[]).map((platform) => <li key={platform}><a href={channelDirectory[platform].href} target="_blank" rel="noreferrer"><ChannelMark platform={platform} />{channelDirectory[platform].name} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul></div>
      </div>
      </InkRidges>
    </footer>
  );
}
