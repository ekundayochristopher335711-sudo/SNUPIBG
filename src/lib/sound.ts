"use client";

import { useSyncExternalStore } from "react";

import type { Sfx } from "./sound-engine";

/*
 * Sound on or off, remembered across pages and visits. The site tries to play
 * immediately, then resumes at the first gesture if the browser blocks it.
 *
 * This module is tiny and always loaded; the synthesiser (sound-engine.ts)
 * loads only when sound is on. Some browsers require a gesture before audio
 * can start, even for a visitor who has played sound here before.
 */

const KEY = "snupi-sound";
export const SOUND_EVENT = "snupi:sound";

type Pref = "on" | "off";
// A new visitor decides at the entrance; never begin playing before that choice.
let fallbackPref: Pref = "off";

function read(): Pref {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "off" || saved === "on" ? saved : fallbackPref;
  } catch {
    return fallbackPref;
  }
}

let engine: Promise<typeof import("./sound-engine")> | null = null;
const load = () => (engine ??= import("./sound-engine"));

/** Create/resume the context while the browser is handling a user gesture. */
function unlockAudio() {
  const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Audio) return;
  try {
    const context = window.__snupiAudio ?? new Audio();
    window.__snupiAudio = context;
    if (context.state !== "running") void context.resume().catch(() => {});
  } catch {
    // Audio can still be enabled later using the switch.
  }
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === KEY && fn();
  const onEvent = () => fn();
  window.addEventListener("storage", onStorage);
  window.addEventListener(SOUND_EVENT, onEvent);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SOUND_EVENT, onEvent);
  };
}

/** Whether sound is on, for components. Always "off" on the server. */
export function useSound(): boolean {
  return useSyncExternalStore(subscribe, () => read() === "on", () => false);
}

export function isSoundOn() {
  return read() === "on";
}

/** Turn sound on or off. Call it from a click or key handler so the browser lets audio start. */
export function setSound(on: boolean) {
  fallbackPref = on ? "on" : "off";
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // The in-memory preference still follows the choice for this page.
  }
  notify();
  if (on) {
    unlockAudio();
    void load().then((e) => e.start());
  }
  else if (engine) void engine.then((e) => e.stop());
}

export function toggleSound() {
  setSound(!isSoundOn());
}

/** Play an effect if sound is on. Never loads the synthesiser just for this. */
export function sfx(name: Sfx) {
  if (!engine || !isSoundOn()) return;
  void engine.then((e) => e.sfx(name));
}

let installed = false;

/**
 * Site-wide wiring, installed once from the sound toggle: resume on the first
 * interaction when sound was chosen before, pause in hidden tabs, and the M
 * key as an instant mute (ignored while typing in a field).
 */
export function installSound() {
  if (installed) return;
  installed = true;

  if (isSoundOn()) void load().then((e) => e.start());

  window.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("[data-menu-open], [data-menu-close]")) sfx("parchment");
    else if (target?.closest(".site-button, .channel-links__item, .site-end a")) sfx("click");
  }, true);
  const unlock = (event: Event) => {
    if (!isSoundOn()) return;
    if (event.target instanceof Element && event.target.closest(".sound-toggle")) return;
    unlockAudio();
    void load().then((e) => e.start());
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };
  // A browser may reject autoplay until the visitor's first gesture.
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
  window.addEventListener(SOUND_EVENT, () => {
    if (isSoundOn()) void load().then((e) => e.start());
  });
  document.addEventListener("visibilitychange", () => {
    if (engine) void engine.then((e) => e.pause(document.hidden));
  });

  window.addEventListener("keydown", (e) => {
    if (e.key !== "m" && e.key !== "M") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    toggleSound();
  });
}
