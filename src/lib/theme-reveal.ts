const IMPACT_MS = 155;
const SLASH_MS = 610;

let finishActive: (() => void) | undefined;

/** Draw one slash across the viewport and switch themes when the blade reaches the far edge. */
export function revealTheme(update: () => void) {
  finishActive?.();
  if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }

  const slash = document.createElement("div");
  slash.className = "theme-sword-slash";
  slash.setAttribute("aria-hidden", "true");
  document.body.append(slash);

  let applied = false;
  const apply = () => {
    if (applied) return;
    applied = true;
    update();
  };
  const impact = window.setTimeout(apply, IMPACT_MS);
  const end = window.setTimeout(finish, SLASH_MS);

  function finish() {
    window.clearTimeout(impact);
    window.clearTimeout(end);
    apply();
    slash.remove();
    finishActive = undefined;
  }

  finishActive = finish;
}
