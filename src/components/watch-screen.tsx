"use client";

import { Words } from "@/components/language";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChannelMark } from "@/components/channel-mark";
import { replays, watchReplay } from "@/content/gaming";
import { channels } from "@/content/site";
import { setVideoConsent, useVideoConsent } from "@/lib/privacy";
import { VideoConsentPrompt } from "@/components/video-consent-prompt";

const featured = replays[0];
const minimumTwitchWidth = 400;
type Fallback = "offline" | "unavailable" | "narrow";
type Mode = "poster" | "twitch" | "replay";

type TwitchPlayer = {
  addEventListener(event: string, handler: () => void): void;
  removeEventListener(event: string, handler: () => void): void;
  destroy?(): void;
};
type TwitchConstructor = {
  new (target: HTMLElement, options: { channel: string; parent: string[]; width: string; height: string; autoplay: boolean; muted: boolean }): TwitchPlayer;
  ONLINE: string;
  OFFLINE: string;
  ENDED: string;
  ERROR: string;
  PLAYING: string;
  PLAYBACK_BLOCKED: string;
};

function installedPlayer() {
  return (window as Window & { Twitch?: { Player?: TwitchConstructor } }).Twitch?.Player;
}

let sdk: Promise<TwitchConstructor> | undefined;
function loadTwitch() {
  const installed = installedPlayer();
  if (installed) return Promise.resolve(installed);
  if (sdk) return sdk;
  sdk = new Promise<TwitchConstructor>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error("Twitch player unavailable"));
    };
    const timer = window.setTimeout(fail, 10000);
    script.src = "https://player.twitch.tv/js/embed/v1.js";
    script.async = true;
    script.onerror = fail;
    script.onload = () => {
      window.clearTimeout(timer);
      const Player = installedPlayer();
      if (Player) resolve(Player);
      else fail();
    };
    document.head.append(script);
  }).catch((error) => {
    sdk = undefined;
    throw error;
  });
  return sdk;
}

function TwitchScreen({ onFallback }: { onFallback: (reason: Fallback) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const host = container.current;
    const screen = host?.parentElement;
    if (!host || !screen) return;
    let active = true;
    let player: TwitchPlayer | undefined;
    let events: [string, () => void][] = [];
    const fallback = (reason: Fallback) => {
      if (!active) return;
      active = false;
      onFallback(reason);
    };
    const timer = window.setTimeout(() => fallback("unavailable"), 16000);
    const ready = () => {
      window.clearTimeout(timer);
      if (active) setLoading(false);
    };
    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (screen.isConnected && width > 0 && width < minimumTwitchWidth) fallback("narrow");
    });
    resize.observe(screen);
    void loadTwitch().then((Player) => {
      if (!active) return;
      player = new Player(host, {
        channel: "snupi_bg", parent: [window.location.hostname],
        width: "100%", height: "100%", autoplay: true, muted: false,
      });
      host.querySelector("iframe")?.setAttribute("title", "SNUPIBG on Twitch");
      events = [
        [Player.ONLINE, ready], [Player.PLAYING, ready], [Player.PLAYBACK_BLOCKED, ready],
        [Player.OFFLINE, () => fallback("offline")], [Player.ENDED, () => fallback("offline")],
        [Player.ERROR, () => fallback("unavailable")],
      ];
      events.forEach(([event, handler]) => player?.addEventListener(event, handler));
    }).catch(() => fallback("unavailable"));
    return () => {
      active = false;
      ready();
      resize.disconnect();
      events.forEach(([event, handler]) => player?.removeEventListener(event, handler));
      player?.destroy?.();
      host.replaceChildren();
    };
  }, [onFallback]);
  return (
    <div className="watch-screen__embed" aria-busy={loading}>
      <div ref={container} className="watch-screen__frame" />
      {loading && <p className="watch-screen__connecting" role="status"><Words>Connecting to Twitch…</Words></p>}
    </div>
  );
}

const fallbackCopy: Record<Fallback, string> = {
  offline: "Twitch is offline. Here’s Pascal’s saved replay.",
  unavailable: "Twitch couldn’t start. Here’s Pascal’s saved replay.",
  narrow: "Playing the replay here. The live channel opens on Twitch.",
};

export function WatchScreen() {
  const [mode, setMode] = useState<Mode>("poster");
  const [pending, setPending] = useState<"twitch" | "replay" | null>(null);
  const consent = useVideoConsent();
  const [reason, setReason] = useState<Fallback | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const fallback = useCallback((why: Fallback) => { setReason(why); setMode("replay"); }, []);
  useEffect(() => {
    if (mode === "poster" && returnFocus.current) {
      returnFocus.current = false;
      poster.current?.focus({ preventScroll: true });
    }
  }, [mode]);
  useEffect(() => {
    if (consent !== "allowed" && mode !== "poster") setMode("poster");
  }, [consent, mode]);

  const tuneIn = () => {
    if (screen.current && screen.current.clientWidth < minimumTwitchWidth) return fallback("narrow");
    setReason(null);
    setMode("twitch");
  };
  function playReplay() {
    setReason(null);
    setMode("replay");
  }

  function requestVideo(next: "twitch" | "replay") {
    if (consent !== "allowed") { setPending(next); return; }
    if (next === "twitch") tuneIn();
    else playReplay();
  }

  function allowPending() {
    const next = pending;
    setVideoConsent("allowed");
    setPending(null);
    if (next === "twitch") tuneIn();
    if (next === "replay") playReplay();
  }

  function closePlayer() {
    returnFocus.current = true;
    setMode("poster");
    setPending(null);
    setReason(null);
  }

  return (
    <section id="watch" className="shell watch-chapter" aria-labelledby="watch-title">
      <div className="watch-screen">
        <header className="watch-screen__panel">
          <div>
            <h2 id="watch-title"><Words>The Screening Room</Words></h2>
            <p><Words>Watch Pascal on Twitch or settle in for a saved run.</Words></p>
            <p className="text-sm text-fg-muted"><Words>Playing a video loads Twitch or YouTube content and may set cookies.</Words></p>
          </div>
          <Link className="watch-screen__archive" href="/replays"><Words>Replay archive</Words> <span aria-hidden="true">→</span></Link>
        </header>
        <div className="watch-screen__stage">
          <div className="watch-screen__housing">
            <div className="watch-screen__viewport" ref={screen}>
              {mode === "poster" && (
                <button ref={poster} type="button" className="watch-screen__poster" onClick={() => requestVideo("twitch")}>
                  <span className="watch-screen__play" aria-hidden="true">▶</span>
                  <span><Words>Watch here</Words></span>
                </button>
              )}
              {mode === "twitch" && consent === "allowed" && <TwitchScreen onFallback={fallback} />}
              {mode === "replay" && consent === "allowed" && <iframe
                className="watch-screen__embed" title={featured.title + " · SNUPIBG osu! replay"}
                src={"https://www.youtube-nocookie.com/embed/" + featured.id + "?autoplay=1&playsinline=1&rel=0"}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
              />}
              {pending && <VideoConsentPrompt onAllow={allowPending} onCancel={() => setPending(null)} />}
            </div>
            <div className="watch-screen__caption">
              <span role="status"><Words>{reason ? fallbackCopy[reason] : mode === "twitch" ? "Twitch · SNUPIBG" : mode === "replay" ? featured.title + " · " + featured.detail : "Twitch and osu! replays"}</Words></span>
              {mode !== "poster" && <button type="button" onClick={closePlayer}><Words>Close player</Words></button>}
            </div>
          </div>
          <div className="watch-screen__sources" role="group" aria-label="Choose what to watch">
            <a className="watch-screen__source" href={channels.twitch} target="_blank" rel="noreferrer">
              <span className="watch-screen__platform"><ChannelMark platform="twitch" /></span>
              <span className="watch-screen__source-copy"><strong>Twitch</strong><small><Words>SNUPIBG channel</Words></small></span>
              <span className="watch-screen__source-arrow" aria-hidden="true">↗</span>
            </a>
            <button className="watch-screen__source" type="button" onClick={() => requestVideo("replay")} aria-label={"Play " + featured.title}
              aria-pressed={mode === "replay"}>
              <span className="watch-screen__thumbnail"><Image src={featured.image} alt="" width={160} height={90} /><span>{featured.duration}</span></span>
              <span className="watch-screen__source-copy"><strong>{featured.title}</strong><small><Words>{featured.detail}</Words></small></span>
              <span className="watch-screen__source-arrow" aria-hidden="true">▶</span>
            </button>
            <a className="watch-screen__external" href={watchReplay(featured.id)} target="_blank" rel="noreferrer">
              <ChannelMark platform="youtube" /> <Words>Open replay on YouTube</Words> <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
