import { state } from './state.js';

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

export function beep(freq = 880, count = 2, dur = 0.35) {
  if (state.settings.sound) {
    try {
      ensureAudio();
      for (let i = 0; i < count; i++) {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.connect(g);
        g.connect(audioCtx.destination);
        o.type = 'sine';
        o.frequency.value = freq;
        const t = audioCtx.currentTime + i * (dur + 0.05);
        g.gain.setValueAtTime(0.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.start(t);
        o.stop(t + dur);
      }
    } catch (e) {
      /* тихо */
    }
  }
  if (state.settings.vibration && navigator.vibrate) {
    navigator.vibrate([180, 80, 180]);
  }
}