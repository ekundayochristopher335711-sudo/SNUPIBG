"use client";

import { Words } from "@/components/language";
import { useRef } from "react";

import { ChannelMark } from "@/components/channel-mark";
import { channelDirectory, site } from "@/content/site";
import { sfx } from "@/lib/sound";

const platforms = ["twitch", "kick", "youtube", "discord", "instagram"] as const;

function Name() {
  return <>SNUPI<span className="sigil__suffix">BG</span></>;
}

export function HeroSigil() {
  const suspendHover = useRef(false);

  return (
    <div className="sigil" onPointerLeave={() => { suspendHover.current = false; }}>
      <h1 id="hero-title" className="sr-only">{site.brand}</h1>
      <details onToggle={(event) => {
        if (event.currentTarget.open && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          sfx("slash");
        }
      }}>
        <summary onClick={(event) => {
          const details = event.currentTarget.closest("details");
          if (!details?.open) return;

          event.preventDefault();
          if (event.detail > 0 && event.target instanceof Element && !event.target.closest(".sigil__close-label")) return;

          suspendHover.current = true;
          details.open = false;
        }}>
          <span
            className="sigil__stage"
            aria-hidden="true"
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse" || suspendHover.current) return;
              const details = event.currentTarget.closest("details");
              if (details) details.open = true;
            }}
          >
            <span className="sigil__name"><Name /></span>
            <span className="sigil__shard sigil__shard--top"><Name /></span>
            <span className="sigil__shard sigil__shard--bottom"><Name /></span>
            <span className="sigil__shard sigil__shard--left"><Name /></span>
            <span className="sigil__shard sigil__shard--right"><Name /></span>
            <span className="sigil__dash"><i /></span>
            <span className="sigil__dash sigil__dash--return"><i /></span>
            <span className="sigil__cut" onAnimationStart={() => sfx("slash")} />
            <span className="sigil__cut sigil__cut--return" onAnimationStart={() => sfx("slash-return")} />
          </span>
          <span className="sr-only sigil__open-label"><Words>Reveal channels</Words></span>
          <span className="sigil__close-label"><Words>Restore name</Words></span>
        </summary>
        <nav className="sigil__channels" aria-label="SNUPI_BG channels">
          {platforms.map((platform) => (
            <a key={platform} href={channelDirectory[platform].href} target="_blank" rel="noreferrer">
              <ChannelMark platform={platform} />
              <span>{channelDirectory[platform].name}</span>
              <span className="sr-only"> <Words>(opens in a new tab)</Words></span>
            </a>
          ))}
        </nav>
      </details>
    </div>
  );
}
