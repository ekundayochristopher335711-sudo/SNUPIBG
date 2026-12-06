"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ChannelMark } from "@/components/channel-mark";
import { replays, watchReplay } from "@/content/gaming";
import { channels } from "@/content/site";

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
    const ready = () => window.clearTimeout(timer);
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
      host.querySelector("iframe")?.setAttribute("title", "SNUPI_BG on Twitch");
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
  return <div ref={container} className="watch-screen__embed" />;
}

const fallbackCopy: Record<Fallback, string> = {
  offline: "Twitch is offline. Here’s Pascal’s saved replay.",
  unavailable: "Twitch couldn’t start. Here’s Pascal’s saved replay.",
  narrow: "Playing the replay here. The live channel opens on Twitch.",
};

export function WatchScreen() {
  const [mode, setMode] = useState<Mode>("poster");
  const [reason, setReason] = useState<Fallback | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const fallback = useCallback((why: Fallback) => { setReason(why); setMode("replay"); }, []);
  const tuneIn = () => {
    if (screen.current && screen.current.clientWidth < minimumTwitchWidth) return fallback("narrow");
    setReason(null);
    setMode("twitch");
  };
  function playReplay() {
    setReason(null);
    setMode("replay");
  }

  return (
    <section id="watch" className="shell watch-chapter" aria-labelledby="watch-title">
      <div className="watch-screen">
        <div className="watch-screen__panel">
          <h2 id="watch-title">The Screening Room</h2>
          <p>Watch Pascal on Twitch or settle in for a saved run.</p>
          <div className="watch-screen__sources" role="group" aria-label="Choose what to watch">
            <a href={channels.twitch} target="_blank" rel="noreferrer" aria-current={mode === "twitch" || undefined}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                if (!screen.current || screen.current.clientWidth < minimumTwitchWidth) return;
                event.preventDefault();
                tuneIn();
              }}><ChannelMark platform="twitch" /> Twitch channel</a>
            <button type="button" onClick={playReplay} aria-pressed={mode === "replay"}><ChannelMark platform="youtube" /> {featured.title}</button>
          </div>
          <div className="watch-screen__outside">
            <a href={channels.twitch} target="_blank" rel="noreferrer">Open Twitch <span aria-hidden="true">↗</span></a>
            <a href={watchReplay(featured.id)} target="_blank" rel="noreferrer">Open replay <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="watch-screen__housing">
          <div className="watch-screen__viewport" ref={screen}>
            {mode === "poster" && (
              <a href={channels.twitch} className="watch-screen__poster" aria-label="Watch the broadcast or featured replay"
                onClick={(event) => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  tuneIn();
                }}>
                <span className="watch-screen__play" aria-hidden="true">▶</span>
              </a>
            )}
            {mode === "twitch" && <TwitchScreen onFallback={fallback} />}
            {mode === "replay" && <iframe
              className="watch-screen__embed" title={featured.title + " · SNUPI_BG osu! replay"}
              src={"https://www.youtube-nocookie.com/embed/" + featured.id + "?autoplay=1&playsinline=1&rel=0"}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
            />}
          </div>
          <div className="watch-screen__caption">
            <span role="status">{reason ? fallbackCopy[reason] : mode === "twitch" ? "Twitch · SNUPI_BG" : mode === "replay" ? featured.title + " · " + featured.detail : "Twitch / Replay archive"}</span>
            {mode !== "poster" && <button type="button" onClick={() => { setMode("poster"); setReason(null); }}>Close player</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
