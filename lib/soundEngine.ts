"use client";

export type PostSfxType =
  | "seal"
  | "stamp"
  | "chute"
  | "drawer"
  | "flip"
  | "pin"
  | "lang"
  | "wax-break"
  | "stamp-thud"
  | "chute-slide"
  | "card-flip"
  | "pin-drop";

const SOUND_MUTED_KEY = "clover404:soundMuted";
const MASTER_GAIN_CEILING = 0.32;
const ROOM_TONE_GAIN = 0.008;

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let ambientSource: AudioBufferSourceNode | null = null;
let ambientGain: GainNode | null = null;
let soundEnabled = false;

export function readStoredSoundMuted(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_MUTED_KEY);
    if (raw === "false") return false;
    return true;
  } catch {
    return true;
  }
}

export function writeStoredSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_MUTED_KEY, muted ? "true" : "false");
  } catch {
    // Ignore storage quota / privacy mode failures cleanly
  }
}

function ensureMasterBus(ctx: AudioContext): GainNode {
  if (masterGain && masterGain.context === ctx) {
    return masterGain;
  }
  const gain = ctx.createGain();
  gain.gain.value = MASTER_GAIN_CEILING;
  gain.connect(ctx.destination);
  masterGain = gain;
  return gain;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  ensureMasterBus(audioCtx);
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Warm brown-tinted noise smoothed with a raised-cosine edge blend for seamless looping
  let lastOut = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.035 * white) / 1.035;
    data[i] = Math.max(-1, Math.min(1, lastOut * 2.5));
  }
  const fadeSamples = Math.min(2048, Math.floor(length / 8));
  for (let i = 0; i < fadeSamples; i += 1) {
    const w = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    data[i] *= w;
    data[length - 1 - i] *= w;
  }
  noiseBuffer = buffer;
  return buffer;
}

function stopAmbientNodes(): void {
  if (ambientSource) {
    try {
      ambientSource.stop();
      ambientSource.disconnect();
    } catch {
      // Already stopped
    }
    ambientSource = null;
  }
  if (ambientGain) {
    try {
      ambientGain.disconnect();
    } catch {
      // Already disconnected
    }
    ambientGain = null;
  }
}

export function syncAmbientTone(): void {
  const shouldPlay =
    soundEnabled &&
    typeof document !== "undefined" &&
    document.visibilityState === "visible";

  if (!shouldPlay) {
    stopAmbientNodes();
    return;
  }

  if (ambientSource) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const bus = ensureMasterBus(ctx);
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(ROOM_TONE_GAIN, ctx.currentTime + 0.45);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start();

    ambientSource = src;
    ambientGain = gain;
  } catch {
    // Web Audio unavailable in sandboxed environment
  }
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (enabled) {
    getAudioContext();
  }
  syncAmbientTone();
}

function normalizeSfxType(
  raw: string,
): "seal" | "stamp" | "chute" | "drawer" | "flip" | "pin" | null {
  switch (raw) {
    case "seal":
    case "wax-break":
      return "seal";
    case "stamp":
    case "stamp-thud":
      return "stamp";
    case "chute":
    case "chute-slide":
      return "chute";
    case "drawer":
      return "drawer";
    case "flip":
    case "card-flip":
    case "lang":
      return "flip";
    case "pin":
    case "pin-drop":
      return "pin";
    default:
      return null;
  }
}

function scheduleSoftSine(
  ctx: AudioContext,
  bus: GainNode,
  startFreq: number,
  endFreq: number,
  startTime: number,
  attackSec: number,
  durationSec: number,
  peakGain: number,
): void {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + durationSec * 0.85,
    );
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(bus);
  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.015);
}

function scheduleSoftNoise(
  ctx: AudioContext,
  bus: GainNode,
  filterType: BiquadFilterType,
  filterFreq: number,
  qValue: number,
  startTime: number,
  attackSec: number,
  durationSec: number,
  peakGain: number,
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.value = qValue;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(bus);
  src.start(startTime);
  src.stop(startTime + durationSec + 0.02);
}

export function playSoundEffect(type: PostSfxType | string): void {
  if (!soundEnabled) return;
  const kind = normalizeSfxType(type);
  if (!kind) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const bus = ensureMasterBus(ctx);
  const now = ctx.currentTime + 0.005;

  try {
    if (kind === "seal") {
      // Soft filtered paper & wax peel rustle with warm sine undertone
      scheduleSoftNoise(ctx, bus, "bandpass", 1150, 1.1, now, 0.016, 0.12, 0.24);
      scheduleSoftSine(ctx, bus, 210, 92, now, 0.008, 0.095, 0.16);
      return;
    }

    if (kind === "stamp") {
      // Deep warm wooden rubber-stamp thump (110Hz -> 55Hz) + soft low-passed paper tap
      scheduleSoftSine(ctx, bus, 110, 55, now, 0.007, 0.13, 0.42);
      scheduleSoftNoise(ctx, bus, "lowpass", 480, 0.7, now, 0.006, 0.075, 0.22);
      return;
    }

    if (kind === "chute") {
      // Warm C5 -> E5 -> G5 soft bell chime + gentle ticket punch tap
      const chime = [523.25, 659.25, 783.99];
      chime.forEach((freq, idx) => {
        scheduleSoftSine(
          ctx,
          bus,
          freq,
          freq,
          now + idx * 0.065,
          0.012,
          0.26,
          0.18,
        );
      });
      scheduleSoftSine(ctx, bus, 310, 135, now + 0.015, 0.005, 0.06, 0.14);
      return;
    }

    if (kind === "drawer") {
      // Warm four-note brass desk compartment shimmer
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        scheduleSoftSine(
          ctx,
          bus,
          freq,
          freq,
          now + idx * 0.048,
          0.014,
          0.28,
          0.14,
        );
      });
      return;
    }

    if (kind === "flip") {
      // Gentle marimba / cardstock paper brush tick
      scheduleSoftSine(ctx, bus, 480, 440, now, 0.006, 0.075, 0.14);
      scheduleSoftNoise(ctx, bus, "bandpass", 1400, 1.3, now, 0.01, 0.055, 0.11);
      return;
    }

    // "pin": soft wooden corkboard thumbtack tap
    scheduleSoftSine(ctx, bus, 340, 185, now, 0.006, 0.065, 0.22);
    scheduleSoftNoise(ctx, bus, "lowpass", 720, 0.8, now, 0.005, 0.04, 0.1);
  } catch {
    // Ignore transient audio context errors
  }
}

export function emitPostSfx(type: PostSfxType): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type } }));
}
