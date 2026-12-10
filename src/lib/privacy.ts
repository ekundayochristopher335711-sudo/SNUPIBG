"use client";

import { useSyncExternalStore } from "react";

export type VideoConsent = "unset" | "essential" | "allowed";

const KEY = "snupi-video-consent-v1";
export const VIDEO_CONSENT_EVENT = "snupi:video-consent";
export const PRIVACY_OPEN_EVENT = "snupi:privacy-open";

let fallback: VideoConsent = "unset";

export function readVideoConsent(): VideoConsent {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "essential" || saved === "allowed" ? saved : fallback;
  } catch {
    return fallback;
  }
}

export function setVideoConsent(choice: Exclude<VideoConsent, "unset">) {
  fallback = choice;
  try { localStorage.setItem(KEY, choice); } catch {}
  window.dispatchEvent(new Event(VIDEO_CONSENT_EVENT));
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === KEY) listener(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(VIDEO_CONSENT_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(VIDEO_CONSENT_EVENT, listener);
  };
}

export function useVideoConsent() {
  return useSyncExternalStore(subscribe, readVideoConsent, () => "unset" as VideoConsent);
}
