import { sfx } from "./sound";

export type Theme = "light" | "dark";

const CUT_SEQUENCE_MS = 1460;
const PAGE_TURN_MS = 1000;
const strikes = ["diagonal", "return", "spine"] as const;
let cutting = false;

function pageCutGeometry(root: HTMLElement, theme: Theme) {
  const width = root.clientWidth;
  const height = root.clientHeight;
  const headings = document.querySelectorAll(".sigil__stage, main h1, main h2");
  let x = width * .5;
  let y = height * .46;
  let closest = Infinity;

  for (const heading of headings) {
    const bounds = heading.getBoundingClientRect();
    const middle = bounds.top + bounds.height * .51;
    if (bounds.width < 40 || bounds.height < 22 || middle < height * .2 || middle > height * .7) continue;
    const distance = Math.abs(middle - height * .46);
    if (distance >= closest) continue;
    closest = distance;
    x = Math.min(width * .72, Math.max(width * .23, bounds.left + bounds.width * .5));
    y = middle;
  }

  const slope = Math.min(width < height ? .37 : .22, height * .29 / width) * (theme === "light" ? -1 : 1);
  const yAt = (ratio: number) => (y + (width * ratio - x) * slope) * 100 / height;
  // Both clips share this edge, down to the small nicks in the paper.
  const edge = [[0, 0], [.22, 0], [.35, .38], [.47, -.24], [.63, .34], [.78, 0], [1, 0]];
  const seam = edge.map(([ratio, nick]) => `${ratio * 100}% ${yAt(ratio) + nick}%`);
  const main = document.querySelector("main")?.getBoundingClientRect();
  const fallbackSeam = edge.map(([ratio, nick]) =>
    `${ratio * 100}% ${(yAt(ratio) + nick) * height / 100 - (main?.top ?? 0)}px`,
  );

  return {
    "--book-cut-x": `${x * 100 / width}%`,
    "--book-cut-y": `${y * 100 / height}%`,
    "--diagonal-angle": `${Math.atan(slope) * 180 / Math.PI}deg`,
    "--upper-leaf-clip": `polygon(0 0, 100% 0, ${seam.slice().reverse().join(", ")})`,
    "--lower-leaf-clip": `polygon(${seam.join(", ")}, 100% 100%, 0 100%)`,
    "--fallback-leaf-clip": `polygon(0 0, 100% 0, ${fallbackSeam.reverse().join(", ")})`,
    "--book-cut-duration": `${CUT_SEQUENCE_MS}ms`,
  };
}

function makeBookCuts(theme: Theme) {
  const overlay = document.createElement("div");
  overlay.className = "theme-book-cut";
  overlay.setAttribute("aria-hidden", "true");

  for (const leaf of ["upper", "lower"]) {
    const rim = document.createElement("span");
    rim.className = "theme-book-cut__rim";
    rim.dataset.leaf = leaf;
    overlay.append(rim);
  }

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

    for (let i = 0; i < 6; i++) {
      const scrap = document.createElement("i");
      scrap.className = "theme-book-cut__scrap";
      strike.append(scrap);
    }

    overlay.append(strike);
  });

  return overlay;
}

/** Move two clipped copies of the full viewport before turning to the next palette. */
export function revealTheme(theme: Theme, update: () => void) {
  if (cutting) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    if (!document.hidden) sfx("click");
    return;
  }

  const root = document.documentElement;
  const geometry = Object.entries(pageCutGeometry(root, theme));
  const overlay = makeBookCuts(theme);
  cutting = true;
  root.dataset.swordTransition = theme;
  for (const [property, value] of geometry) root.style.setProperty(property, value);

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
    for (const [property] of geometry) root.style.removeProperty(property);
    delete root.dataset.swordPlaying;
    delete root.dataset.swordFallback;
    delete root.dataset.swordTransition;
    cutting = false;
  }

  function respectMotion() {
    if (!motion.matches && !document.hidden) return;
    transition?.skipTransition();
    finish();
  }

  function play() {
    if (finished) return;
    root.dataset.swordPlaying = "";
    // Change the live view while both leaves are away from the viewport.
    impactTimer = window.setTimeout(apply, PAGE_TURN_MS);
    if (!transition) endTimer = window.setTimeout(finish, CUT_SEQUENCE_MS);
  }

  function playWithoutSnapshots() {
    root.dataset.swordFallback = "";
    document.body.append(overlay);
    play();
  }

  document.addEventListener("visibilitychange", respectMotion);
  motion.addEventListener("change", respectMotion);

  if (typeof document.startViewTransition === "function" && CSS.supports("mask-composite", "intersect")) {
    try {
      transition = document.startViewTransition(() => {
        // Capture the same content on both sides; the theme changes during the turn.
        if (!finished) document.body.append(overlay);
      });
      void transition.ready.then(play, finish);
      void transition.finished.then(finish, finish);
    } catch {
      playWithoutSnapshots();
    }
  } else {
    playWithoutSnapshots();
  }
}
