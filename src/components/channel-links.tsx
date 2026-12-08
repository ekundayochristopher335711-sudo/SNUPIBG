import { channelDirectory } from "@/content/site";

import { ChannelMark } from "./channel-mark";

export function ChannelLinks({ channels }: { channels: readonly (keyof typeof channelDirectory)[] }) {
  return (
    <ul className="channel-links">
      {channels.map((platform) => {
        const channel = channelDirectory[platform];
        return (
          <li key={platform}>
            <a href={channel.href} className="channel-links__item" data-platform={platform} target="_blank" rel="noreferrer">
              <ChannelMark platform={platform} />
              <div>
                <strong>{channel.name}</strong>
                <p>{channel.detail}</p>
              </div>
              <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
