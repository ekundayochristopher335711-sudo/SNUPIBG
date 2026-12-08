/*
 * Site audio, synthesised in the browser with the Web Audio API: an
 * original score and every effect are generated here, so there are no audio
 * files to download and nothing to license.
 *
 * Loaded only once a visitor turns sound on (see sound.ts). Nothing here runs
 * before then, and nothing plays without a click or key press first, as
 * browsers require.
 *
 * A slow D-minor score pairs a soft pad with struck strings and a low drum.
 */

type Sfx = "click" | "whoosh" | "slash" | "slash-return" | "paper-slice" | "paper-return" | "paper-split" | "parchment" | "drum";

const BPM = 74;
const STEP = 60 / BPM / 4; // a sixteenth note, in seconds
const BARS = 32;
const LOOKAHEAD = 0.12; // schedule this far ahead (s)
const TICK_MS = 25;

// MIDI note numbers. Chords are root, third, fifth (+ the root an octave up).
const CHORDS = [
  [50, 53, 57], // Dm
  [46, 50, 53], // B♭
  [43, 46, 50], // Gm
  [45, 49, 52], // A (major: the leading tone C♯ gives the lift)
];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

let ctx: AudioContext | null = null;
let master: GainNode;
let musicBus: GainNode;
let sfxBus: GainNode;
let delayIn: GainNode;
let noise: AudioBuffer;
let timer = 0;
let step = 0;
let nextTime = 0;
let playing = false;
const lastPlayed = new Map<Sfx, number>();

declare global {
  interface Window {
    /** An AudioContext the entry screen unlocked inside a click, before React loaded. */
    __snupiAudio?: AudioContext;
  }
}

function build() {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = window.__snupiAudio ?? new AC();
  window.__snupiAudio = ctx;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(comp).connect(ctx.destination);

  musicBus = ctx.createGain();
  musicBus.gain.value = 0.32;
  musicBus.connect(master);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = 0.7;
  sfxBus.connect(master);

  // A dotted-eighth echo for the arpeggio: the "futuristic" shimmer.
  delayIn = ctx.createGain();
  const delay = ctx.createDelay(1);
  delay.delayTime.value = STEP * 3;
  const fb = ctx.createGain();
  fb.gain.value = 0.21;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  delayIn.connect(delay).connect(tone).connect(fb).connect(delay);
  tone.connect(musicBus);

  const len = ctx.sampleRate * 1;
  noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

/* ---------------------------------------------------------------- */
/* Instruments                                                       */
/* ---------------------------------------------------------------- */

function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function noiseHit(t: number, dest: AudioNode, type: BiquadFilterType, freq: number, q: number, peak: number, decay: number, rate = 1) {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = rate;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  env(g, t, peak, 0.002, decay);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random() * 0.5);
  src.stop(t + decay + 0.05);
}

function tone(t: number, dest: AudioNode, type: OscillatorType, freq: number, peak: number, attack: number, decay: number, detune = 0) {
  const c = ctx!;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  const g = c.createGain();
  env(g, t, peak, attack, decay);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

function bass(t: number, midi: number, len: number) {
  const c = ctx!;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = hz(midi - 12);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 6;
  f.frequency.setValueAtTime(1100, t);
  f.frequency.exponentialRampToValueAtTime(220, t + len);
  const g = c.createGain();
  env(g, t, 0.32, 0.004, len);
  o.connect(f).connect(g).connect(musicBus);
  o.start(t);
  o.stop(t + len + 0.05);
}

/** The pad: three slightly detuned saws per note, dark, slow to open. */
function pad(t: number, chord: number[], len: number) {
  const c = ctx!;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 1;
  f.frequency.setValueAtTime(420, t);
  f.frequency.linearRampToValueAtTime(1100, t + len * 0.6);
  f.frequency.linearRampToValueAtTime(500, t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.8);
  g.gain.setValueAtTime(0.05, t + len - 0.4);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  f.connect(g).connect(musicBus);
  for (const n of chord)
    for (const det of [-9, 0, 8]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(n);
      o.detune.value = det;
      o.connect(f);
      o.start(t);
      o.stop(t + len + 0.05);
    }
}

/** Schedule one sixteenth of the courtyard score. */
function playStep(s: number, t: number) {
  const bar = Math.floor(s / 16) % BARS;
  const i = s % 16;
  const section = Math.floor(bar / 8); // 0 A, 1 B, 2 A', 3 B'
  const action = section % 2 === 1;
  const chord = CHORDS[Math.floor(bar / 2) % 4];
  const root = chord[0];

  // Pad on every two-bar chord change, in the suspense sections (and quietly under the action).
  if (i === 0 && bar % 2 === 0 && (!action || section === 3)) pad(t, chord, STEP * 32);

  if (i === 0 || (action && i === 10)) {
    bass(t, root, STEP * 2.4);
    tone(t, musicBus, "sine", hz(root - 12), .16, .012, .42);
  }
  if (i === 3 || i === 11 || (action && i === 14)) {
    const note = hz(chord[(bar + i) % chord.length] + 12);
    tone(t, musicBus, "triangle", note, .12, .005, .62);
    tone(t, delayIn, "sine", note * 2.01, .07, .012, .5);
  }

}

function schedule() {
  const c = ctx!;
  while (nextTime < c.currentTime + LOOKAHEAD) {
    playStep(step, nextTime);
    nextTime += STEP;
    step = (step + 1) % (BARS * 16);
  }
}

/* ---------------------------------------------------------------- */
/* Effects                                                           */
/* ---------------------------------------------------------------- */

const vary = (base: number, amount = 0.06) => base * (1 + (Math.random() * 2 - 1) * amount);

function bladePass(t: number, from: number, to: number, strength: number) {
  const c = ctx!;
  const source = c.createBufferSource();
  source.buffer = noise;
  const edge = c.createBiquadFilter();
  edge.type = "bandpass";
  edge.Q.value = .83;
  edge.frequency.setValueAtTime(vary(590), t);
  edge.frequency.exponentialRampToValueAtTime(vary(3450), t + .059);
  edge.frequency.exponentialRampToValueAtTime(vary(1590), t + .18);

  const air = c.createGain();
  env(air, t, .58 * strength, .052, .134);

  const pan = c.createStereoPanner();
  pan.pan.setValueAtTime(from, t);
  pan.pan.linearRampToValueAtTime(to, t + .18);
  pan.connect(sfxBus);

  source.connect(edge).connect(air).connect(pan);
  source.start(t, Math.random() * .55);
  source.stop(t + .21);
  tone(t + .058, pan, "triangle", vary(1320), .085 * strength, .003, .045);
  tone(t + .067, pan, "sine", vary(2104), .086 * strength, .002, .27);
  return pan;
}

function cutPaper(t: number, from: number, to: number, strength: number, split = false) {
  const pan = bladePass(t, from, to, strength);
  const impact = t + .073;
  noiseHit(impact, pan, "bandpass", vary(1850), 1.1, .94 * strength, .054);
  noiseHit(impact + .012, pan, "highpass", vary(3560), .65, .38 * strength, .083);
  // The fibers tear in short, uneven bursts behind the edge.
  for (const delay of [.029, .068, .109, .152]) {
    noiseHit(impact + delay, pan, "bandpass", vary(996 + delay * 4200), 1.4, .32 * strength * (1 - delay * 4), .042);
  }
  if (split) {
    tone(impact, sfxBus, "triangle", 91, .29, .004, .13);
    noiseHit(impact, sfxBus, "lowpass", 340, .78, .61, .16);
    noiseHit(impact + .095, sfxBus, "bandpass", 680, .8, .36, .18);
  }
}

const EFFECTS: Record<Sfx, (t: number) => void> = {
  click: (t) => {
    tone(t, sfxBus, "triangle", vary(553), .21, .004, .11);
    tone(t + .013, sfxBus, "sine", vary(829), .11, .004, .17);
  },
  drum: (t) => {
    tone(t, sfxBus, "sine", vary(145), .32, .003, .18);
    noiseHit(t, sfxBus, "bandpass", 930, 1.4, .23, .045);
  },
  parchment: (t) => {
    for (const delay of [0, .054, .122]) noiseHit(t + delay, sfxBus, "bandpass", vary(1150), 1.5, .20, .095);
  },
  slash: (t) => bladePass(t, -.78, .62, .79),
  "slash-return": (t) => bladePass(t, .82, -.72, .91),
  "paper-slice": (t) => cutPaper(t, -.82, .70, .82),
  "paper-return": (t) => cutPaper(t, .80, -.76, .89),
  "paper-split": (t) => cutPaper(t, -.36, .42, 1, true),
  whoosh: (t) => {
    noiseHit(t, sfxBus, "lowpass", 710, .85, .36, .22);
    noiseHit(t + .055, sfxBus, "bandpass", 1690, 1.2, .24, .24);
  },
};

/* ---------------------------------------------------------------- */
/* Public API                                                        */
/* ---------------------------------------------------------------- */

/** Unlock and fade the sound in. Call from inside a click or key handler. */
export async function start() {
  const c = build();
  if (c.state !== "running") await c.resume().catch(() => {});
  const t = c.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0.32, t + 1.2);
  if (!playing) {
    playing = true;
    step = 0;
    nextTime = c.currentTime + 0.1;
    timer = window.setInterval(schedule, TICK_MS);
  }
}

/** Fade everything out and stop the clock. */
export function stop() {
  if (!ctx) return;
  const c = ctx;
  const t = c.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0, t + 0.25);
  window.clearInterval(timer);
  playing = false;
  window.setTimeout(() => {
    if (!playing) void c.suspend().catch(() => {});
  }, 400);
}

/** Pause while the tab is hidden (no music to a background tab), carry on when it returns. */
export function pause(hidden: boolean) {
  if (!ctx || !playing) return;
  if (hidden) {
    window.clearInterval(timer);
    void ctx.suspend().catch(() => {});
  } else {
    void ctx.resume().then(() => {
      nextTime = Math.max(nextTime, ctx!.currentTime + 0.05);
      window.clearInterval(timer);
      timer = window.setInterval(schedule, TICK_MS);
    });
  }
}

/**
 * Play an effect. The same effect never stacks on itself (a short cooldown),
 * and each play is varied slightly in pitch so repeats don't sound copied.
 */
export function sfx(name: Sfx) {
  if (!ctx || !playing || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (now - (lastPlayed.get(name) ?? -1) < 0.12) return;
  lastPlayed.set(name, now);
  EFFECTS[name](now + 0.005);
}

export type { Sfx };
