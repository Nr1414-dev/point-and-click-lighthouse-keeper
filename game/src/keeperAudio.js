// keeperAudio.js — suara sintetis WebAudio, tanpa file eksternal.
// Blip klik, denting lonceng, dan dengung kemenangan; tombol M mematikan.

let audioCtx = null;
let muted = false;

export function keeperToggleMute() {
  muted = !muted;
  return muted;
}

export function keeperIsMuted() {
  return muted;
}

function ensureAudio() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function playKeeperBlip(freq, dur, type) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq || 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.12));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (dur || 0.12));
  } catch {
    // Audio tidak pernah boleh mematikan game.
  }
}

export function playKeeperBell() {
  playKeeperBlip(880, 0.5, 'sine');
  setTimeout(() => playKeeperBlip(1320, 0.4, 'sine'), 120);
}

export function playKeeperChime() {
  [523, 659, 784].forEach((f, i) => setTimeout(() => playKeeperBlip(f, 0.35, 'triangle'), i * 140));
}
