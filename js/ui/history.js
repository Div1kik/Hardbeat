import { state, save } from '../state.js';
import { esc, fmtDate, fmtDur } from '../utils.js';
import { requestRender } from '../render-hook.js';

export function renderHistory(el) {
  if (state.history.length === 0) {
    el.innerHTML = `<div class="empty">Пока нет завершённых тренировок.<br>Начните тренировку — она появится здесь.</div>`;
    return;
  }
  const sorted = [...state.history].reverse();
  el.innerHTML = `
    <div style="display:flex;align-items:center;margin:12px 0 14px;">
      <h2 style="margin:0;font-size:20px;">История</h2>
      <span class="muted" style="margin-left:auto;font-size:13px;">${state.history.length} тренировок</span>
    </div>
    ${sorted.map((h) => `
      <div class="hist-entry">
        <div class="hist-head">
          <div class="hist-date">${esc(h.dayName)}</div>
          <div class="hist-meta">${fmtDate(h.date)} · ${fmtDur(h.duration)}</div>
        </div>
        ${h.exercises.map((ex) => `
          <div class="hist-ex"><b>${esc(ex.name)}</b>: ${ex.sets.map((s) => `${s.weight}кг×${s.reps}`).join(', ')}</div>
        `).join('')}
        <div style="text-align:right;margin-top:8px;">
          <button class="btn-secondary" style="padding:6px 12px;font-size:12px;" data-action="delhist" data-id="${h.id}">Удалить</button>
        </div>
      </div>
    `).join('')}`;
}

export function deleteHistory(id) {
  if (!confirm('Удалить запись?')) return;
  state.history = state.history.filter((h) => h.id !== id);
  save();
  requestRender();
}