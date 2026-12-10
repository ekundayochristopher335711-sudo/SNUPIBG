"use client";

import { Words } from "@/components/language";
import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { watchReplay, type Replay } from "@/content/gaming";
import { setVideoConsent, useVideoConsent } from "@/lib/privacy";
import { VideoConsentPrompt } from "@/components/video-consent-prompt";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readHash() {
  return window.location.hash.slice(1);
}

function emptyHash() {
  return "";
}

const noSubscription = () => () => {};

function ReplayPlayer({ replay, panelId, Title }: { replay: Replay; panelId: string; Title: "h2" | "h3" }) {
  const [playing, setPlaying] = useState(false);
  const [asking, setAsking] = useState(false);
  const consent = useVideoConsent();
  const frame = useRef<HTMLIFrameElement>(null);
  const launch = useRef<HTMLAnchorElement>(null);
  const hadPlayer = useRef(false);
  const url = watchReplay(replay.id);
  const titleId = useId();

  useEffect(() => {
    if (playing) frame.current?.focus({ preventScroll: true });
    else if (hadPlayer.current) launch.current?.focus({ preventScroll: true });
    hadPlayer.current = playing;
  }, [playing]);
  useEffect(() => {
    if (consent !== "allowed" && playing) setPlaying(false);
  }, [consent, playing]);

  return (
    <article id={panelId} className="replay-viewer__panel" aria-labelledby={titleId}>
      <div className="replay-viewer__media">
        {playing && consent === "allowed" ? (
          <iframe
            ref={frame}
            className="stream-player"
            src={`https://www.youtube-nocookie.com/embed/${replay.id}?autoplay=1&rel=0`}
            title={`${replay.title} · osu! replay`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <a
            ref={launch}
            className="stream-player"
            href={url}
            aria-label={`Play ${replay.title}`}
            onClick={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
              event.preventDefault();
              if (consent === "allowed") setPlaying(true);
              else setAsking(true);
            }}
          >
            <Image src={replay.image} alt="" fill sizes="(min-width: 56rem) 62vw, 94vw" className="object-cover" />
            <span className="stream-player__play" aria-hidden="true"><span className="replay-play-icon" /></span>
          </a>
        )}
        {asking && <VideoConsentPrompt onAllow={() => { setVideoConsent("allowed"); setAsking(false); setPlaying(true); }} onCancel={() => setAsking(false)} />}
      </div>
      <div className="replay-viewer__caption">
        <div>
          <Title id={titleId}>{replay.title}</Title>
          <p className="replay-viewer__meta"><Words>{replay.detail}</Words> · {replay.duration}</p>
          <p><Words>{replay.description}</Words></p>
          {!playing && <p className="mt-2 text-sm text-fg-muted"><Words>Playing a replay loads YouTube content and may set cookies.</Words></p>}
        </div>
        <div className="replay-viewer__actions">
          {playing && <button type="button" className="site-button site-button--outline" onClick={() => setPlaying(false)}><Words>Close player</Words></button>}
          <a href={url} target="_blank" rel="noreferrer" className="link-underline text-sm text-accent">
            <Words>Watch on YouTube</Words> <span aria-hidden="true">↗</span><span className="sr-only"> <Words>(opens in a new tab)</Words></span>
          </a>
        </div>
      </div>
    </article>
  );
}

export function ReplayLibrary({ replays, deepLinks = false }: { replays: readonly Replay[]; deepLinks?: boolean }) {
  const panelId = useId();
  const [selection, setSelection] = useState("");
  const fragment = useSyncExternalStore(deepLinks ? subscribeToHash : noSubscription, deepLinks ? readHash : emptyHash, emptyHash);
  const chosen = replays.find((replay) => replay.slug === (deepLinks ? fragment : selection)) ?? replays[0];

  if (!chosen) return null;

  return (
    <div className="replay-viewer">
      <ul className="replay-viewer__list" aria-label="Choose an osu! replay">
        {replays.map((replay) => (
          <li id={deepLinks ? replay.slug : undefined} key={replay.slug}>
            <a
              href={watchReplay(replay.id)}
              aria-current={replay.slug === chosen.slug || undefined}
              aria-controls={panelId}
              onClick={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                if (replay.slug === chosen.slug) return;
                if (deepLinks) {
                  window.history.replaceState(window.history.state, "", `#${replay.slug}`);
                  window.dispatchEvent(new Event("hashchange"));
                } else {
                  setSelection(replay.slug);
                }
              }}
            >
              <span className="replay-viewer__thumbnail">
                <Image src={replay.image} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <span className="replay-viewer__label">
                <strong>{replay.title}</strong>
                <span><Words>{replay.detail}</Words></span>
              </span>
              <span className="replay-viewer__duration">{replay.duration}</span>
            </a>
          </li>
        ))}
      </ul>
      <ReplayPlayer key={chosen.slug} replay={chosen} panelId={panelId} Title={deepLinks ? "h2" : "h3"} />
    </div>
  );
}
