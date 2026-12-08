import { sfx } from "./sound";

export type Theme = "light" | "dark";

const duration = 2160;
let inTransit = false;

function layer(name: string, parent: HTMLElement) {
  const element = document.createElement("span");
  element.className = "eclipse-" + name;
  parent.append(element);
  return element;
}

/** Align the instrument, change the live palette at totality, then open the iris. */
export function revealTheme(theme: Theme, update: () => void) {
  if (inTransit) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    if (!document.hidden) sfx("click");
    return;
  }

  inTransit = true;
  const overlay = document.createElement("div");
  overlay.className = "eclipse-transit";
  overlay.dataset.destination = theme;
  overlay.style.setProperty("--cycle", duration + "ms");
  overlay.inert = true;
  overlay.setAttribute("aria-hidden", "true");

  const veil = layer("veil", overlay);
  const dial = layer("dial", overlay);
  layer("scale", dial);
  layer("engraving", dial);
  const well = layer("well", dial);
  layer("sun", well);
  layer("moon", well);
  layer("pointer", dial);

  let applied = false;
  function align() {
    if (applied) return;
    applied = true;
    update();
    if (!motion.matches && !document.hidden) sfx(theme === "light" ? "dawn" : "dusk");
  }
  function finish() {
    clearTimeout(watchdog);
    document.removeEventListener("visibilitychange", respectPreference);
    motion.removeEventListener("change", respectPreference);
    align();
    overlay.remove();
    inTransit = false;
  }
  function respectPreference() {
    if (motion.matches || document.hidden) finish();
  }

  veil.addEventListener("animationstart", e => {
    if (e.animationName === "eclipse-aperture") align();
  });
  overlay.addEventListener("animationend", e => {
    if (e.target === overlay && e.animationName === "eclipse-cycle") finish();
  });
  document.addEventListener("visibilitychange", respectPreference);
  motion.addEventListener("change", respectPreference);
  const watchdog = window.setTimeout(finish, duration + 250);
  document.body.append(overlay);
  sfx("dial");
}
