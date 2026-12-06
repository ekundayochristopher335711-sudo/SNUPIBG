"use client";

import { ChannelMark } from "@/components/channel-mark";
import { channelDirectory, site } from "@/content/site";
import { sfx } from "@/lib/sound";

const platforms = ["twitch", "kick", "youtube", "discord", "instagram"] as const;

function Name() {
  return <>SNUPI<span className="sigil__suffix">_BG</span></>;
}

export function HeroSigil() {
  return (
    <div className="sigil">
      <h1 id="hero-title" className="sr-only">{site.brand}</h1>
      <details onToggle={(event) => { if (event.currentTarget.open) sfx("slash"); }}>
        <summary>
          <span className="sigil__stage" aria-hidden="true">
            <span className="sigil__name"><Name /></span>
            <span className="sigil__shard sigil__shard--top"><Name /></span>
            <span className="sigil__shard sigil__shard--bottom"><Name /></span>
            <span className="sigil__dash"><i /></span>
            <span className="sigil__cut" />
          </span>
          <span className="sigil__cue">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 20 9-9m-5 1 4 4M10 12l8-9 3-1-1 4-8 8" /></svg>
            <span className="sigil__open-label">Reveal channels</span>
            <span className="sigil__close-label">Restore name</span>
          </span>
        </summary>
        <nav className="sigil__channels" aria-label="SNUPI_BG channels">
          {platforms.map((platform) => (
            <a key={platform} href={channelDirectory[platform].href} target="_blank" rel="noreferrer">
              <ChannelMark platform={platform} />
              <span>{channelDirectory[platform].name}</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </nav>
      </details>
    </div>
  );
}
