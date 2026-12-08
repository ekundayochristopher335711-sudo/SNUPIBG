import { sfx } from "./sound";

export type Theme = "light" | "dark";

const CUT_SEQUENCE_MS = 1620;
const CAPTURE_PIXEL_LIMIT = 2_500_000;
const strikes = ["diagonal", "return", "spine"] as const;
let cutting = false;
let useLightweightCut = false;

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
  const edge = [[0, 0], [.22, 0], [.35, .38], [.47, -.24], [.63, .34], [.78, 0], [1, 0]];
  const seam = edge.map(([ratio, nick]) => [ratio * 100, (y + (width * ratio - x) * slope) * 100 / height + nick]);

  // Trace two shapes joined along the viewport edge. The opening between them
  // reveals the new page while the old pixels come from just one capture.
  function split(upperGap: string, lowerGap: string) {
    const upper = seam.map(([px, py]) => `${px}% calc(${py}% - ${upperGap})`).reverse().join(", ");
    const lower = seam.map(([px, py]) => `${px}% calc(${py}% + ${lowerGap})`).join(", ");
    return `polygon(evenodd, 0 0, 100% 0, ${upper}, 0 0, 0 100%, ${lower}, 100% 100%, 0 100%, 0 0)`;
  }

  return {
    "--book-cut-x": `${x * 100 / width}%`,
    "--book-cut-y": `${y * 100 / height}%`,
    "--diagonal-angle": `${Math.atan(slope) * 180 / Math.PI}deg`,
    "--book-clip-closed": split("0px", "0px"),
    "--book-clip-open": split("var(--book-first-upper)", "var(--book-first-lower)"),
    "--book-clip-wide": split("var(--book-wide-gap)", "var(--book-wide-gap)"),
    "--book-clip-clear": split("110vh", "110vh"),
    "--book-cut-duration": `${CUT_SEQUENCE_MS}ms`,
  };
}

function makeBookCuts(theme: Theme) {
  const overlay = document.createElement("div");
  overlay.className = "theme-book-cut";
  overlay.setAttribute("aria-hidden", "true");

  const seam = document.createElement("span");
  seam.className = "theme-book-cut__seam";
  overlay.append(seam);

  for (const leaf of ["upper", "lower"]) {
    const rim = document.createElement("span");
    rim.className = "theme-book-cut__rim";
    rim.dataset.leaf = leaf;
    seam.append(rim);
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

    for (let i = 0; i < 4; i++) {
      const scrap = document.createElement("i");
      scrap.className = "theme-book-cut__scrap";
      strike.append(scrap);
    }

    overlay.append(strike);
  });

  return overlay;
}

/** Split the outgoing page to reveal the incoming palette underneath. */
export function revealTheme(theme: Theme, update: () => void) {
  if (cutting) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    if (!document.hidden) sfx("click");
    return;
  }

  const root = document.documentElement;
  const started = performance.now();
  const pixels = root.clientWidth * root.clientHeight * window.devicePixelRatio ** 2;
  const geometry = Object.entries(pageCutGeometry(root, theme));
  const overlay = makeBookCuts(theme);
  cutting = true;
  root.dataset.swordTransition = theme;
  for (const [property, value] of geometry) root.style.setProperty(property, value);

  let transition: ViewTransition | undefined;
  let watchdog = 0;
  let frame = 0;
  let previousFrame = 0;
  let slowFrames = 0;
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
    window.clearTimeout(watchdog);
    cancelAnimationFrame(frame);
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

  function finishAfterEvents() {
    // Animation promises can settle before the browser dispatches strike events.
    requestAnimationFrame(finish);
  }

  function play() {
    if (finished) return;
    root.dataset.swordPlaying = "";
  }

  function watchFrames(now: number) {
    const gap = previousFrame ? now - previousFrame : 0;
    if (gap > 75) slowFrames++;
    if (gap > 200 || slowFrames >= 2) {
      useLightweightCut = true;
      return;
    }
    previousFrame = now;
    frame = requestAnimationFrame(watchFrames);
  }

  function playWithoutSnapshots() {
    root.dataset.swordFallback = "";
    overlay.querySelector(".theme-book-cut__blade")?.addEventListener("animationstart", apply, { once: true });
    document.body.append(overlay);
    play();
    const effects = overlay.getAnimations({ subtree: true });
    void Promise.allSettled(effects.map((effect) => effect.finished)).then(finishAfterEvents);
  }

  document.addEventListener("visibilitychange", respectMotion);
  motion.addEventListener("change", respectMotion);
  watchdog = window.setTimeout(() => {
    if (transition) useLightweightCut = true;
    transition?.skipTransition();
    finish();
  }, CUT_SEQUENCE_MS + 650);

  if (!useLightweightCut && pixels <= CAPTURE_PIXEL_LIMIT && typeof document.startViewTransition === "function") {
    try {
      transition = document.startViewTransition(() => {
        if (finished) return;
        apply();
        document.body.append(overlay);
      });
      void transition.ready.then(() => {
        if (finished) return;
        if (performance.now() - started > 175) useLightweightCut = true;
        if (!useLightweightCut) frame = requestAnimationFrame(watchFrames);
        play();
      }, () => {
        useLightweightCut = true;
        finish();
      });
      void transition.finished.then(finishAfterEvents, finish);
    } catch {
        useLightweightCut = true;
      playWithoutSnapshots();
    }
  } else {
    playWithoutSnapshots();
  }
}
