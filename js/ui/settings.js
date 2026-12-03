import { state, save, applyTheme, resetAll, load } from '../state.js';
import { requestRender } from '../render-hook.js';

export function renderSettings(el) {
  const s = state.settings;
  el.innerHTML = `
    <h2 style="margin:12px 0 16px;font-size:20px;">Настройки</h2>

    <div class="card">
      <div class="card-title">Интерфейс</div>
      <div class="setting-row">
        <div class="label">Тёмная тема
          <div class="sub">Переключить на светлую</div>
        </div>
        <button class="switch ${s.theme === 'dark' ? 'on' : ''}" data-action="toggle-theme"></button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Обратная связь</div>
      <div class="setting-row">
        <div class="label">Звук таймера</div>
        <button class="switch ${s.sound ? 'on' : ''}" data-action="toggle-sound"></button>
      </div>
      <div class="setting-row">
        <div class="label">Вибрация</div>
        <button class="switch ${s.vibration ? 'on' : ''}" data-action="toggle-vibration"></button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Данные</div>
      <button class="btn-secondary big" data-action="export">📤 Экспорт в JSON</button>
      <button class="btn-secondary big" data-action="import-trigger">📥 Импорт из JSON</button>
      <input type="file" id="import-file" accept="application/json,.json" style="display:none">
      <div class="sub" style="margin-top:8px;text-align:center;">Программа + история + настройки</div>
    </div>

    <div class="card">
      <div class="card-title" style="color:var(--danger);">Опасная зона</div>
      <button class="btn-secondary big danger" data-action="clear-history">Очистить историю</button>
      <button class="btn-secondary big danger" data-action="clear-all">Удалить всё</button>
    </div>

    <p class="muted" style="text-align:center;font-size:12px;margin-top:20px;">
      Данные хранятся локально на устройстве.<br>Делайте экспорт для резервной копии.
    </p>`;
}

export function toggleTheme() {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  save();
  requestRender();
}

export function toggleSound() {
  state.settings.sound = !state.settings.sound;
  save();
  requestRender();
}

export function toggleVibration() {
  state.settings.vibration = !state.settings.vibration;
  if (state.settings.vibration && navigator.vibrate) navigator.vibrate(100);
  save();
  requestRender();
}

export function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gym-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importData(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object') throw new Error('Неверный формат');
    if (!confirm('Заменить текущие данные импортированными?')) return;

    const def = JSON.parse(JSON.stringify(state));
    localStorage.setItem('gym_builder_v2', JSON.stringify(parsed));
    load();
    save();
    requestRender();
    alert('Импорт выполнен ✓');
  } catch (e) {
    alert('Ошибка импорта: ' + e.message);
  }
}

export function clearHistory() {
  if (!confirm('Удалить всю историю тренировок?')) return;
  state.history = [];
  save();
  requestRender();
}

export function clearAll() {
  if (!confirm('Удалить ВСЁ: программу, историю и настройки? Это необратимо.')) return;
  resetAll();
  save();
  requestRender();
}