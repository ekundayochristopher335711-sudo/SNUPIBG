import { Words } from "@/components/language";
import Link from "next/link";

import { channelDirectory, nav, site, streamChannels } from "@/content/site";

import { SnupiLogo } from "./brand";
import { LocalTime } from "./local-time";
import { PrivacyOpenButton } from "./privacy-choices";

import Image from "next/image";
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
      <Image src="/art/imperial-citadel.webp" alt="" fill sizes="100vw" className="footer-city__art" />
      <div className="shell site-end__inner">
        <div>
          <Link href="/" className="masthead__brand" aria-label="Snupi BG home"><SnupiLogo size={42} /> <span>{site.brand}</span></Link>
          <p className="mt-3 text-sm text-fg-muted"><Words>{site.location}</Words> · <LocalTime /></p>
        </div>
        <nav aria-label="Footer"><h2 className="footer-label"><Words>Explore</Words></h2>
          <ul>
            {[{href:"/",label:"Home"},...nav].map(({ href, label }) => <li key={href}><Link href={href}><Words>{label}</Words></Link></li>)}
          </ul>
        </nav>
        <div className="footer-channels"><h2 className="footer-label"><Words>Find Snupi</Words></h2><ul aria-label="Channels">
          {([...streamChannels, "discord", "instagram", "linkedin"] as const).map((platform) => <li key={platform}><a aria-label={channelDirectory[platform].name + " (opens in a new tab)"} title={channelDirectory[platform].name} href={channelDirectory[platform].href} target="_blank" rel="noreferrer"><ChannelMark platform={platform} /></a></li>)}
        </ul></div>
        <p className="footer-privacy"><Words>Your language, sound, theme, and game score are saved in this browser.</Words> <PrivacyOpenButton /></p>
      </div>
      <div className="footer-city"><MinionPatrol /></div>
    </footer>
  );
}
