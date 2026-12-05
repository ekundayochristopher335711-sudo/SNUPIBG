"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { site } from "@/content/site";
import { isSoundOn, setSound, sfx } from "@/lib/sound";

import { terminalData as data } from "./terminal-data";
import { TerminalBar } from "./terminal-bar";
import { toggleTheme } from "./theme-toggle";

/*
 * A small terminal with a fixed set of commands. Input is only ever matched
 * against the list below; nothing a visitor types is evaluated or executed.
 */

type Line = { id: number; kind: "input" | "output" | "error"; content: React.ReactNode };

const MAX_INPUT = 64;

const COMMANDS = [
  { name: "help", description: "list commands" },
  { name: "about", description: "meet SNUPI_BG" },
  { name: "games", description: "show both main games" },
  { name: "replays", description: "list osu! replays" },
  { name: "open", description: "open a replay or page, e.g. open scarlet" },
  { name: "channels", description: "stream and community links" },
  { name: "play", description: "launch DEBUG.EXE" },
  { name: "theme", description: "change the site theme" },
  { name: "sound", description: "sound on or off" },
  { name: "menu", description: "open the site menu" },
  { name: "date", description: "local time in Sofia" },
  { name: "clear", description: "clear this screen" },
];

const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: site.timeZone, weekday: "long", hour: "2-digit", minute: "2-digit" });

function Cmd({ children }: { children: React.ReactNode }) {
  return <span className="term-cmd">{children}</span>;
}

const SUGGESTIONS = ["help", "games", "replays", "channels", "play", "sound on"];

export function Welcome() {
  return (
    <>
      <p className="text-fg">{site.brand} terminal</p>
      <p className="term-dim">
        Type <Cmd>help</Cmd> or tap a suggestion. Tab completes commands, and ↑ or ↓ recalls earlier commands.
      </p>
    </>
  );
}

export function Terminal({ autoFocus = false, bar = true, className }: { autoFocus?: boolean; bar?: boolean; className?: string }) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "output", content: <Welcome /> }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);

  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const print = (kind: Line["kind"], content: React.ReactNode) =>
    setLines((prev) => [...prev, { id: nextId.current++, kind, content }].slice(-60));

  function run(raw: string) {
    const input = raw.trim().slice(0, MAX_INPUT);
    if (!input) return;
    sfx("click");
    print("input", input);
    setHistory((previous) => [...previous, input].slice(-30));
    setCursor(-1);

    const [command, ...rest] = input.toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    switch (command) {
      case "help":
        print("output", (
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {COMMANDS.map((item) => (
              <li key={item.name}><Cmd>{item.name.padEnd(10, " ")}</Cmd><span className="text-fg-muted">{item.description}</span></li>
            ))}
          </ul>
        ));
        break;
      case "about":
        print("output", <p>{site.name} streams League of Legends and osu! from Sofia. <Link href="/about" className="link-underline">About Pascal</Link></p>);
        break;
      case "games":
        print("output", <ul className="space-y-1">
          <li><Link href="/#league-of-legends" className="link-underline">League of Legends</Link> · Zed on the Rift</li>
          <li><Link href="/#osu" className="link-underline">osu!</Link> · osu!standard and Double Time</li>
        </ul>);
        break;
      case "replays":
      case "ls":
        print("output", (
          <ol className="space-y-1">
            {data.replays.map((replay) => (
              <li key={replay.slug}>
                <Link href={`/replays#${replay.slug}`} className="link-underline">{replay.title}</Link>
                <span className="term-dim"> · {replay.detail} · {replay.duration}</span>
              </li>
            ))}
          </ol>
        ));
        break;
      case "open": {
        const replay = arg && data.replays.find((item) => item.slug.startsWith(arg) || item.title.toLowerCase().startsWith(arg));
        const path = data.routes.get(arg) ?? (replay ? `/replays#${replay.slug}` : undefined);
        if (!path) {
          print("error", "Try open replays, open scarlet, or open community.");
          break;
        }
        const [pathname, hash] = path.split("#");
        print("output", `Opening ${arg} …`);
        if (pathname === location.pathname) {
          inputRef.current?.closest("dialog")?.close();
          if (hash) location.hash = hash;
        } else {
          router.push(path);
        }
        break;
      }
      case "channels":
        print("output", (
          <ul className="space-y-1">
            {data.channels.map((channel) => (
              <li key={channel.name}><a href={channel.href} target="_blank" rel="noreferrer" className="link-underline">{channel.name}</a></li>
            ))}
          </ul>
        ));
        break;
      case "play":
        print("output", "Launching DEBUG.EXE …");
        router.push("/play");
        break;
      case "theme":
        toggleTheme();
        print("output", "Theme switched.");
        break;
      case "sound": {
        const want = arg === "on" || (arg !== "off" && !isSoundOn());
        setSound(want);
        print("output", want ? "Sound on. Press M to mute." : "Sound off.");
        break;
      }
      case "menu":
        document.querySelector<HTMLElement>("[data-menu-open]")?.click();
        break;
      case "date":
        print("output", `${timeFormat.format(new Date())} in ${site.location}`);
        break;
      case "clear":
        setLines([]);
        break;
      case "whoami":
        print("output", "Visitor in the SNUPI_BG lobby.");
        break;
      default:
        print("error", `Unknown command: ${command}. Type help.`);
    }
  }

  function complete() {
    const query = value.trim().toLowerCase();
    if (!query) return;
    if (query.startsWith("open ")) {
      const term = query.slice(5);
      const match = [...data.routes.keys(), ...data.replays.map((replay) => replay.slug)].find((entry) => entry.startsWith(term));
      if (match) setValue(`open ${match}`);
      return;
    }
    const match = COMMANDS.find((item) => item.name.startsWith(query));
    if (match) setValue(match.name + (match.name === "open" ? " " : ""));
  }

  return (
    <div className={className ?? "terminal-screen"}>
      {bar && <TerminalBar />}
      <div
        ref={bodyRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        onClick={() => inputRef.current?.focus()}
        className="terminal-body overflow-y-auto px-4 pb-2 pt-4 sm:px-5"
      >
        {lines.map((line) => (
          <div key={line.id} className="mb-2 break-words">
            {line.kind === "input" ? (
              <p>
                <Prompt /> <span className="text-fg">{line.content}</span>
              </p>
            ) : (
              <div className={line.kind === "error" ? "term-error" : undefined}>{line.content}</div>
            )}
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
            setValue("");
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor={inputId}>
            <Prompt />
            <span className="sr-only">Terminal command</span>
          </label>
          <input
            ref={inputRef}
            id={inputId}
            value={value}
            maxLength={MAX_INPUT}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key.length === 1) sfx("tick");
              if (e.key === "Tab" && value.trim()) {
                e.preventDefault();
                complete();
              } else if (e.key === "ArrowUp" && history.length) {
                e.preventDefault();
                const next = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1);
                setCursor(next);
                setValue(history[next]);
              } else if (e.key === "ArrowDown" && cursor !== -1) {
                e.preventDefault();
                const next = cursor + 1;
                if (next >= history.length) {
                  setCursor(-1);
                  setValue("");
                } else {
                  setCursor(next);
                  setValue(history[next]);
                }
              }
            }}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="send"
            className="term-input min-w-0 flex-1 bg-transparent text-base outline-none sm:text-[0.8125rem]"
            placeholder="type help"
          />
        </form>
      </div>
      <div className="term-suggest" aria-label="Suggested commands" role="group">
        {SUGGESTIONS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              run(c);
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Prompt() {
  return (
    <span aria-hidden="true">
      <span className="term-cmd">snupi@arena</span>
      <span className="term-dim"> ~ %</span>
    </span>
  );
}
