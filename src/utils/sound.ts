// Synthesized Web Audio FX — muted by default for 60-iPad amphitheater ergonomics.

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export type SoundKind = 'click' | 'success' | 'error' | 'alarm' | 'victory';

export function playGameSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (kind === 'click') {
    const jitter = 0.96 + Math.random() * 0.08;
    playTone(540 * jitter, 0, 0.06, 'triangle', 0.045);
  } else if (kind === 'success') {
    playTone(523.25, 0, 0.14, 'triangle', 0.07);
    playTone(659.25, 0.09, 0.16, 'triangle', 0.07);
    playTone(783.99, 0.18, 0.24, 'sine', 0.08);
  } else if (kind === 'error') {
    playTone(210, 0, 0.14, 'sawtooth', 0.06);
    playTone(165, 0.1, 0.18, 'sawtooth', 0.055);
  } else if (kind === 'alarm') {
    playTone(340, 0, 0.14, 'square', 0.055);
    playTone(260, 0.15, 0.16, 'square', 0.055);
    playTone(340, 0.32, 0.18, 'square', 0.055);
  } else if (kind === 'victory') {
    playTone(523.25, 0, 0.16, 'triangle', 0.08);
    playTone(659.25, 0.13, 0.16, 'triangle', 0.08);
    playTone(783.99, 0.26, 0.18, 'triangle', 0.08);
    playTone(1046.5, 0.4, 0.45, 'sine', 0.09);
  }
}
