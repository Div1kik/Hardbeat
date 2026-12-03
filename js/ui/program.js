import { state } from '../state.js';
import { esc } from '../utils.js';

export function renderProgram(el) {
  let html = '';
  if (state.days.length === 0) {
    html = `<div class="empty">Пока пусто.<br>Добавьте первый день тренировки 👇</div>`;
  } else {
    html = state.days.map((day) => `
      <section class="day">
        <header class="day-head">
          <input class="day-name" data-day="${day.id}" value="${esc(day.name)}" placeholder="Название дня">
          <div class="day-actions">
            <button class="btn-icon" data-action="start" data-day="${day.id}" title="Начать">▶</button>
            <button class="btn-icon" data-action="delday" data-day="${day.id}" title="Удалить">🗑</button>
          </div>
        </header>
        <div class="exercises">
          ${day.exercises.map((ex) => `
            <div class="ex">
              <div class="ex-main">
                <div class="ex-name">${esc(ex.name)}</div>
                <div class="ex-meta">${ex.sets}×${ex.reps}${ex.weight ? ' · ' + ex.weight + ' кг' : ''} · отдых ${ex.rest}с</div>
              </div>
              <div class="ex-btns">
                <button class="btn-icon small" data-action="editex" data-day="${day.id}" data-ex="${ex.id}">✎</button>
                <button class="btn-icon small" data-action="delex" data-day="${day.id}" data-ex="${ex.id}">✕</button>
              </div>
            </div>
          `).join('')}
        </div>
        <button class="btn-add-ex" data-action="addex" data-day="${day.id}">+ Упражнение</button>
      </section>
    `).join('');
  }
  html += `<button class="btn-add-day" data-action="addday">+ Добавить день</button>`;
  el.innerHTML = html;
}