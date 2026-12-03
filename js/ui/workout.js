import { state, save } from '../state.js';
import { esc, fmt, fmtDate, fmtDur, uid } from '../utils.js';
import { beep } from '../audio.js';
import { setDefaultsForExercise } from '../progress.js';
import { ui, setTab, stopRestTimer } from '../ui-state.js';
import { requestRender } from '../render-hook.js';

export function startWorkout(dayId) {
  const day = state.days.find((d) => d.id === dayId);
  if (!day || day.exercises.length === 0) {
    alert('Добавьте хотя бы одно упражнение в этот день.');
    return;
  }
  stopRestTimer();
  ui.workout = {
    dayId,
    dayName: day.name,
    startTime: Date.now(),
    exIndex: 0,
    setIndex: 0,
    phase: 'work',
    restLeft: 0,
    logs: {},
  };
  document.body.classList.add('fullscreen');
  requestRender();
}

export function renderWorkout(el) {
  const w = ui.workout;
  const day = state.days.find((d) => d.id === w.dayId);
  if (!day) { setTab('program'); return; }

  if (w.phase === 'done') {
    el.innerHTML = `
      <div class="done-screen">
        <div class="done-emoji">💪</div>
        <h2>Тренировка завершена!</h2>
        <p class="muted">${esc(day.name)} · ${fmtDur((Date.now() - w.startTime) / 1000)}</p>
        <button class="btn-primary big" data-action="go-program">К программе</button>
        <button class="btn-secondary big" data-action="restart" data-day="${day.id}">Ещё раз</button>
      </div>`;
    return;
  }

  const ex = day.exercises[w.exIndex];
  const totalEx = day.exercises.length;
  const totalSets = day.exercises.reduce((a, e) => a + e.sets, 0);
  let doneSets = 0;
  for (let i = 0; i < w.exIndex; i++) doneSets += day.exercises[i].sets;
  doneSets += w.setIndex;
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

  const isRest = w.phase === 'rest';
  const logs = w.logs[ex.id] || [];
  const currentLog = logs[w.setIndex] || null;
  const defaults = setDefaultsForExercise(ex);
  const weight = currentLog
    ? currentLog.weight
    : (logs[logs.length - 1]?.weight ?? defaults.weight);
  const reps = currentLog ? currentLog.reps : defaults.reps;

  el.innerHTML = `
    <div class="wo-head">
      <button class="btn-icon" data-action="go-program">←</button>
      <div>
        <div class="wo-title">${esc(day.name)}</div>
        <div class="wo-sub">Упражнение ${w.exIndex + 1} из ${totalEx}</div>
      </div>
      <div class="wo-progress">${pct}%</div>
    </div>

    <div class="wo-card">
      <h2 class="wo-exname">${esc(ex.name)}</h2>
      <div class="wo-meta">Цель: ${ex.sets} подходов × ${ex.reps} повт.${ex.weight ? ' · база ' + ex.weight + ' кг' : ''}</div>
      ${defaults.hint && !logs.length ? `
        <div class="prev-hint">
          Прошлый раз (${fmtDate(defaults.hint.date)}): <b>${defaults.hint.prev}</b>
          ${defaults.hint.suggest ? `<br>💡 Рекомендую сегодня: <span class="suggest">${defaults.hint.suggest} кг</span>` : ''}
        </div>` : ''}
      ${ex.technique ? `<details class="tech"><summary>Техника выполнения</summary><p>${esc(ex.technique)}</p></details>` : ''}

      <div class="sets-row">
        ${Array.from({ length: ex.sets }, (_, i) => {
          const log = logs[i];
          const cls = i < w.setIndex ? 'done' : i === w.setIndex ? 'current' : '';
          const label = log ? `${log.weight}×${log.reps}` : (i + 1);
          return `<div class="set-pill ${cls}">${label}</div>`;
        }).join('')}
      </div>

      ${isRest ? `
        <div class="timer-block">
          <div class="timer-label">Отдых</div>
          <div class="timer-display" id="timer-display">${fmt(w.restLeft)}</div>
          <div class="timer-controls">
            <button class="btn-secondary" data-action="adjust" data-delta="-15">−15с</button>
            <button class="btn-secondary" data-action="adjust" data-delta="15">+15с</button>
          </div>
        </div>
        <button class="btn-primary big" data-action="skip-rest">Пропустить отдых →</button>
      ` : `
        <div class="set-inputs">
          <label>Вес, кг<input id="set-weight" type="number" inputmode="decimal" step="0.5" min="0" value="${weight}"></label>
          <label>Повторы<input id="set-reps" type="number" inputmode="numeric" min="0" value="${reps}"></label>
        </div>
        <button class="btn-primary big" data-action="complete-set">Подход выполнен ✓</button>
      `}
    </div>`;
}

export function completeSet() {
  const w = ui.workout;
  if (!w) return;
  const day = state.days.find((d) => d.id === w.dayId);
  const ex = day.exercises[w.exIndex];
  const weight = parseFloat(document.getElementById('set-weight').value) || 0;
  const reps = parseInt(document.getElementById('set-reps').value) || 0;

  if (!w.logs[ex.id]) w.logs[ex.id] = [];
  w.logs[ex.id][w.setIndex] = { weight, reps };

  const restSec = ex.rest || 0;
  const isLastSet = w.setIndex + 1 >= ex.sets;
  const isLastEx = w.exIndex + 1 >= day.exercises.length;

  if (!isLastSet) {
    w.setIndex++;
    startRestTimer(restSec);
  } else if (!isLastEx) {
    w.exIndex++;
    w.setIndex = 0;
    startRestTimer(restSec);
  } else {
    finishWorkout();
    return;
  }
  requestRender();
}

function startRestTimer(sec) {
  stopRestTimer();
  ui.workout.phase = 'rest';
  ui.workout.restLeft = sec;
  if (sec <= 0) { finishRest(true); return; }
  ui.restHandle = setInterval(() => {
    ui.workout.restLeft--;
    if (ui.workout.restLeft <= 0) { finishRest(false); return; }
    const el = document.getElementById('timer-display');
    if (el) el.textContent = fmt(ui.workout.restLeft);
  }, 1000);
}

export function finishRest(silent) {
  stopRestTimer();
  if (!ui.workout) return;
  ui.workout.phase = 'work';
  ui.workout.restLeft = 0;
  if (!silent) beep(660, 2);
  requestRender();
}

export function adjustRest(delta) {
  if (!ui.workout) return;
  ui.workout.restLeft += delta;
  if (ui.workout.restLeft <= 0) {
    finishRest(true);
    return;
  }
  const el = document.getElementById('timer-display');
  if (el) el.textContent = fmt(ui.workout.restLeft);
}

function finishWorkout() {
  stopRestTimer();
  const w = ui.workout;
  const day = state.days.find((d) => d.id === w.dayId);
  const duration = Math.round((Date.now() - w.startTime) / 1000);

  const entry = {
    id: uid(),
    date: new Date().toISOString(),
    dayId: w.dayId,
    dayName: day.name,
    duration,
    exercises: day.exercises
      .map((ex) => ({
        name: ex.name,
        sets: (w.logs[ex.id] || []).filter(Boolean),
      }))
      .filter((e) => e.sets.length > 0),
  };
  state.history.push(entry);
  save();
  w.phase = 'done';
  beep(880, 3);
  requestRender();
}