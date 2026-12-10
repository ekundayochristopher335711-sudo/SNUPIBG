"use client";

import { useEffect, useState } from "react";

import { Words } from "@/components/language";
import { PRIVACY_OPEN_EVENT, setVideoConsent, useVideoConsent } from "@/lib/privacy";

export function PrivacyOpenButton() {
  return <button type="button" className="privacy-open" onClick={() => window.dispatchEvent(new Event(PRIVACY_OPEN_EVENT))}><Words>Cookie settings</Words></button>;
}

export function PrivacyChoices() {
  const consent = useVideoConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(PRIVACY_OPEN_EVENT, open);
    return () => window.removeEventListener(PRIVACY_OPEN_EVENT, open);
  }, []);

  if (consent !== "unset" && !reopened) return null;

  function choose(choice: "essential" | "allowed") {
    setVideoConsent(choice);
    setReopened(false);
  }

  return (
    <section className="privacy-panel" role="dialog" aria-modal="false" aria-labelledby="privacy-description">
      <p id="privacy-description"><Words>Optional video services may use cookies to play Twitch and YouTube here. Nothing loads unless you accept.</Words></p>
      <div className="privacy-panel__actions">
        <button type="button" className="privacy-panel__primary" onClick={() => choose("allowed")}><Words>Accept</Words></button>
        <button type="button" className="privacy-panel__secondary" onClick={() => choose("essential")}><Words>Decline</Words></button>
      </div>
    </section>
  );
}
