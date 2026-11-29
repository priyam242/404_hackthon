"use client";

export type PostSfxType =
  | "seal"
  | "stamp"
  | "chute"
  | "drawer"
  | "flip"
  | "pin"
  | "wax-break"
  | "stamp-thud"
  | "chute-slide"
  | "card-flip"
  | "pin-drop";

const SOUND_MUTED_KEY = "clover404:soundMuted";

let audioCtx: AudioContext | null = null;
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

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Warm brown-tinted noise for papery textures and gentle rain room tone
  let lastOut = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.04 * white) / 1.04;
    data[i] = Math.max(-1, Math.min(1, lastOut * 2.8));
  }
  noiseBuffer = buffer;
  return buffer;
}

export function syncAmbientTone(): void {
  const shouldPlay =
    soundEnabled &&
    typeof document !== "undefined" &&
    document.visibilityState === "visible";

  if (!shouldPlay) {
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
      ambientGain.disconnect();
      ambientGain = null;
    }
    return;
  }

  if (ambientSource) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.015, ctx.currentTime + 0.35);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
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
      return "flip";
    case "pin":
    case "pin-drop":
      return "pin";
    default:
      return null;
  }
}

export function playSoundEffect(type: PostSfxType | string): void {
  if (!soundEnabled) return;
  const kind = normalizeSfxType(type);
  if (!kind) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    if (kind === "seal") {
      // Crisp wax snap + paper flap lift
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(1600, now);
      hp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      noise.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.09);

      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.07);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.11, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (kind === "stamp") {
      // Warm low-pass rubber-stamp thump + tiny wooden desk resonance
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.24, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(640, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      noise.connect(lp);
      lp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.065);
      return;
    }

    if (kind === "chute") {
      // Brass chute chime + ticket punch click
      const notes = [659.25, 987.77];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.075;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.0001, start);
        og.gain.linearRampToValueAtTime(0.085, start + 0.012);
        og.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
      return;
    }

    if (kind === "drawer") {
      // Cozy three-note brass compartment chord
      const chord = [523.25, 659.25, 783.99];
      chord.forEach((freq, idx) => {
        const start = now + idx * 0.05;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.0001, start);
        og.gain.linearRampToValueAtTime(0.07, start + 0.015);
        og.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
      return;
    }

    if (kind === "flip") {
      // Soft cardstock paper tick
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2100, now);
      bp.Q.value = 1.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.09, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.05);
      return;
    }

    // "pin": crisp corkboard thumbtack tap
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.11, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore transient audio context errors
  }
}

export function emitPostSfx(type: PostSfxType): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type } }));
}
