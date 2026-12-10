"use client";

import { Words } from "@/components/language";

export function VideoConsentPrompt({ onAllow, onCancel }: { onAllow: () => void; onCancel: () => void }) {
  return (
    <div className="video-consent-prompt">
      <p><Words>This video can use Twitch or YouTube cookies. Allow videos to play it here?</Words></p>
      <div>
        <button type="button" className="site-button site-button--solid" onClick={onAllow}><Words>Allow videos and play</Words></button>
        <button type="button" className="site-button site-button--outline" onClick={onCancel}><Words>Cancel</Words></button>
      </div>
    </div>
  );
}
