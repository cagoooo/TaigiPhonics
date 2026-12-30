import { loadSoundEnabled } from './storage';

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (!loadSoundEnabled()) return null;
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function beep(freq: number, durSec: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  try {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(gainVal, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + durSec);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + durSec);
  } catch {
    // ignore audio block
  }
}

export function playCorrectFx(): void {
  beep(587.33, 0.1, 'triangle', 0.07, 0);
  beep(880, 0.16, 'triangle', 0.08, 0.08);
}

export function playWrongFx(): void {
  beep(240, 0.14, 'sawtooth', 0.05, 0);
  beep(190, 0.18, 'sawtooth', 0.05, 0.11);
}

export function playWarningChime(): void {
  beep(659.25, 0.14, 'sine', 0.08, 0);
  beep(659.25, 0.14, 'sine', 0.08, 0.18);
}

export function playTimeUpBell(): void {
  beep(784, 0.25, 'triangle', 0.1, 0);
  beep(659.25, 0.25, 'triangle', 0.1, 0.26);
  beep(523.25, 0.45, 'triangle', 0.11, 0.52);
}
