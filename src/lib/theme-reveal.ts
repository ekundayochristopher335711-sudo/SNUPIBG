import { sfx } from "./sound";

export type Theme = "light" | "dark";

const CUT_SEQUENCE_MS = 1180;
const FALLBACK_REVEAL_MS = 700;
const strikes = ["diagonal", "return", "spine"] as const;
let cutting = false;

function makeBookCuts(theme: Theme) {
  const overlay = document.createElement("div");
  overlay.className = "theme-book-cut";
  overlay.setAttribute("aria-hidden", "true");

  const sounds = theme === "light"
    ? (["paper-slice", "paper-return", "paper-split"] as const)
    : (["paper-return", "paper-slice", "paper-split"] as const);

  strikes.forEach((name, index) => {
    const strike = document.createElement("span");
    strike.className = "theme-book-cut__strike";
    strike.dataset.strike = name;

    const blade = document.createElement("span");
    blade.className = "theme-book-cut__blade";
    blade.addEventListener("animationstart", (event) => {
      if (event.animationName === "book-blade" && !document.hidden) sfx(sounds[index]);
    });
    strike.append(blade);

    for (let i = 0; i < 4; i++) {
      const scrap = document.createElement("i");
      scrap.className = "theme-book-cut__scrap";
      strike.append(scrap);
    }

    overlay.append(strike);
  });

  return overlay;
}

/** Slash through the old theme in three directions to expose the palette underneath. */
export function revealTheme(theme: Theme, update: () => void) {
  if (cutting) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    if (!document.hidden) sfx("click");
    return;
  }

  const root = document.documentElement;
  const overlay = makeBookCuts(theme);
  cutting = true;
  root.dataset.swordTransition = theme;
  root.style.setProperty("--book-cut-duration", `${CUT_SEQUENCE_MS}ms`);

  let transition: ViewTransition | undefined;
  let impactTimer: number | undefined;
  let endTimer: number | undefined;
  let applied = false;
  let finished = false;

  function apply() {
    if (applied) return;
    applied = true;
    update();
  }

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(impactTimer);
    window.clearTimeout(endTimer);
    document.removeEventListener("visibilitychange", respectMotion);
    motion.removeEventListener("change", respectMotion);
    apply();
    overlay.remove();
    root.style.removeProperty("--book-cut-duration");
    delete root.dataset.swordTransition;
    cutting = false;
  }

  function respectMotion() {
    if (!motion.matches && !document.hidden) return;
    transition?.skipTransition();
    finish();
  }

  function playWithoutSnapshots() {
    overlay.dataset.fallback = "";
    overlay.dataset.playing = "";
    document.body.append(overlay);
    impactTimer = window.setTimeout(apply, FALLBACK_REVEAL_MS);
    endTimer = window.setTimeout(finish, CUT_SEQUENCE_MS);
  }

  document.addEventListener("visibilitychange", respectMotion);
  motion.addEventListener("change", respectMotion);

  if (typeof document.startViewTransition === "function" && CSS.supports("mask-composite", "intersect")) {
    try {
      transition = document.startViewTransition(() => {
        apply();
        // The blade and paper scraps are a separate layer over both themes.
        if (!finished) document.body.append(overlay);
      });
      void transition.ready.then(() => {
        if (!finished) overlay.dataset.playing = "";
      }, () => undefined);
      void transition.finished.then(finish, finish);
    } catch {
      playWithoutSnapshots();
    }
  } else {
    playWithoutSnapshots();
  }
}
