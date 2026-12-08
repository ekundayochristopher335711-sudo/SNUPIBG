"use client";

import { useEffect, useRef, useState } from "react";

export function announce(message: string) {
  window.dispatchEvent(new CustomEvent("snupi:notice", { detail: message }));
}

export function SiteToast() {
  const [notice, setNotice] = useState<{text:string; corner:number} | null>(null);
  const sequence = useRef(0);
  useEffect(() => {
    let timer = 0;
    function show(event: Event) {
      const text = (event as CustomEvent<string>).detail;
      if (!text) return;
      clearTimeout(timer);
      setNotice({text, corner: sequence.current++ % 4});
      timer = window.setTimeout(() => setNotice(null), 3500);
    }
    window.addEventListener("snupi:notice", show);
    return () => { clearTimeout(timer); window.removeEventListener("snupi:notice", show); };
  }, []);
  return <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
    {notice && <div key={notice.corner} className="solar-toast" data-corner={notice.corner}>
      <span>{notice.text}</span><button aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button>
    </div>}
  </div>;
}
