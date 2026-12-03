import { state, save } from '../state.js';
import { fmt } from '../utils.js';
import { beep } from '../audio.js';
import { ui, stopInterval } from '../ui-state.js';
import { requestRender } from '../render-hook.js';

export function renderTimer(el) {
  const s = state.settings;
  el.innerHTML = `
    <h2 style="margin:8px 0 16px;font-size:20px;">Интервал-таймер</h2>

    <div class="timer-preset">
      <button class="preset-btn" data-action="preset" data-w="40" data-r="20" data-n="8">
        <b>HIIT 40/20</b><span class="muted">8 кругов</span>
      </button>
      <button class="preset-btn" data-action="preset" data-w="30" data-r="30" data-n="10">
        <b>Табата 30/30</b><span class="muted">10 кругов</span>
      </button>
      <button class="preset-btn" data-action="preset" data-w="60" data-r="15" data-n="6">
        <b>Силовой 60/15</b><span class="muted">6 кругов</span>
      </button>
      <button class="preset-btn" data-action="preset" data-w="20" data-r="10" data-n="10">
        <b>Быстрый 20/10</b><span class="muted">10 кругов</span>
      </button>
    </div>

    <div class="card">
      <div class="card-title">Свои настройки</div>
      <div class="int-config-row">
        <label>Работа, с<input id="int-work" type="number" min="1" value="${s.intWork}"></label>
        <label>Отдых, с<input id="int-rest" type="number" min="1" value="${s.intRest}"></label>
        <label>Кругов<input id="int-rounds" type="number" min="1" value="${s.intRounds}"></label>
        <label>Подготовка, с<input id="int-prep" type="number" min="0" value="${s.intPrep}"></label>
      </div>
      <button class="btn-primary" data-action="int-start">▶ Старт</button>
    </div>

    <div class="card">
      <div class="card-title">Как работает</div>
      <p class="muted" style="font-size:13px;margin:0;line-height:1.6;">
        Таймер проведёт вас через подготовку → работу → отдых → следующий круг.
        Звук и вибрация подскажут смену фаз.
      </p>
    </div>`;
}

export function applyPreset(w, r, n) {
  const wi = document.getElementById('int-work');
  const ri = document.getElementById('int-rest');
  const ni = document.getElementById('int-rounds');
  if (wi) wi.value = w;
  if (ri) ri.value = r;
  if (ni) ni.value = n;
}

export function startInterval() {
  const work = Math.max(1, parseInt(document.getElementById('int-work').value) || 40);
  const rest = Math.max(0, parseInt(document.getElementById('int-rest').value) || 20);
  const rounds = Math.max(1, parseInt(document.getElementById('int-rounds').value) || 8);
  const prep = Math.max(0, parseInt(document.getElementById('int-prep').value) || 5);

  state.settings.intWork = work;
  state.settings.intRest = rest;
  state.settings.intRounds = rounds;
  state.settings.intPrep = prep;
  save();

  ui.interval = {
    paused: false,
    pausedLeft: null,
    phase: prep > 0 ? 'prep' : 'work',
    round: 1,
    work, rest, rounds, prep,
    phaseEnd: Date.now() + (prep > 0 ? prep : work) * 1000,
    handle: null,
  };
  document.getElementById('interval-overlay').classList.remove('hidden');
  document.body.classList.add('fullscreen');
  updateIntervalUI();
  ui.interval.handle = setInterval(intervalTick, 150);
}

function intervalTick() {
  const it = ui.interval;
  if (!it || it.paused) return;
  const left = Math.ceil((it.phaseEnd - Date.now()) / 1000);
  if (left <= 0) intervalAdvance();
  else updateIntervalUI(left);
}

function intervalAdvance() {
  const it = ui.interval;
  if (it.phase === 'prep') {
    it.phase = 'work';
    it.phaseEnd = Date.now() + it.work * 1000;
    beep(880, 2);
  } else if (it.phase === 'work') {
    if (it.round >= it.rounds) {
      it.phase = 'done';
      clearInterval(it.handle);
      it.handle = null;
      beep(1046, 3, 0.5);
      updateIntervalUI(0);
      return;
    }
    if (it.rest > 0) {
      it.phase = 'rest';
      it.phaseEnd = Date.now() + it.rest * 1000;
      beep(440, 1, 0.4);
    } else {
      it.round++;
      it.phase = 'work';
      it.phaseEnd = Date.now() + it.work * 1000;
      beep(660, 1, 0.3);
    }
  } else if (it.phase === 'rest') {
    it.round++;
    it.phase = 'work';
    it.phaseEnd = Date.now() + it.work * 1000;
    beep(880, 2);
  }
  updateIntervalUI();
}

function updateIntervalUI(forceLeft) {
  const it = ui.interval;
  if (!it) return;
  const ov = document.getElementById('interval-overlay');
  ov.className = 'interval-overlay phase-' + (it.phase === 'done' ? 'work' : it.phase);

  let phaseLabel = 'ПОДГОТОВКА';
  if (it.phase === 'work') phaseLabel = 'РАБОТА';
  else if (it.phase === 'rest') phaseLabel = 'ОТДЫХ';
  else if (it.phase === 'done') phaseLabel = 'ГОТОВО';

  let left = 0;
  if (it.phase !== 'done') {
    if (it.paused && it.pausedLeft != null) left = it.pausedLeft;
    else if (forceLeft !== undefined) left = forceLeft;
    else left = Math.max(0, Math.ceil((it.phaseEnd - Date.now()) / 1000));
  }

  document.getElementById('int-phase').textContent = phaseLabel;
  document.getElementById('int-time').textContent = it.phase === 'done' ? '✓' : fmt(left);
  document.getElementById('int-round').textContent =
    it.phase === 'done' ? `Все ${it.rounds} кругов` : `Круг ${it.round} / ${it.rounds}`;
  document.getElementById('int-toggle').textContent =
    it.phase === 'done' ? 'Заново' : (it.paused ? 'Продолжить' : 'Пауза');
}

export function toggleInterval() {
  const it = ui.interval;
  if (!it) return;
  if (it.phase === 'done') {
    closeInterval();
    startInterval();
    return;
  }
  if (it.paused) {
    it.phaseEnd = Date.now() + (it.pausedLeft || 0) * 1000;
    it.paused = false;
    it.pausedLeft = null;
  } else {
    it.pausedLeft = Math.max(0, Math.ceil((it.phaseEnd - Date.now()) / 1000));
    it.paused = true;
  }
  updateIntervalUI();
}

export function closeInterval() {
  stopInterval();
  document.body.classList.remove('fullscreen');
  requestRender();
}

export function resetInterval() {
  closeInterval();
}