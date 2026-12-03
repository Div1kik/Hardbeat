import { requestRender } from './render-hook.js';

export const ui = {
  tab: 'program',
  workout: null,
  interval: null,
  editCtx: { dayId: null, exId: null },
  techTouched: false,
  restHandle: null,
};

export function stopRestTimer() {
  if (ui.restHandle) {
    clearInterval(ui.restHandle);
    ui.restHandle = null;
  }
}

export function stopInterval() {
  if (ui.interval && ui.interval.handle) {
    clearInterval(ui.interval.handle);
  }
  ui.interval = null;
  const el = document.getElementById('interval-overlay');
  if (el) el.classList.add('hidden');
}

export function updateNav(tab) {
  document.querySelectorAll('.bottom-nav button').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

export function setTab(tab) {
  ui.tab = tab;
  ui.workout = null;
  stopRestTimer();
  stopInterval();
  document.body.classList.remove('fullscreen');
  updateNav(tab);
  requestRender();
}

export function goProgram() {
  setTab('program');
}