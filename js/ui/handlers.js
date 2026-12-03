import { state, save } from './state.js';
import { ui, setTab } from './ui-state.js';
import { requestRender } from './render-hook.js';
import { uid } from './utils.js';
import { openExerciseModal } from './ui/modal.js';
import { startWorkout, completeSet, finishRest, adjustRest } from './ui/workout.js';
import {
  startInterval, closeInterval, resetInterval, toggleInterval, applyPreset,
} from './ui/timer.js';
import { deleteHistory } from './ui/history.js';
import {
  toggleTheme, toggleSound, toggleVibration,
  exportData, importData, clearHistory, clearAll,
} from './ui/settings.js';

export function initHandlers() {
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
}

function onClick(e) {
  const navBtn = e.target.closest('.bottom-nav button');
  if (navBtn) {
    setTab(navBtn.dataset.tab);
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const a = btn.dataset.action;
  const dayId = btn.dataset.day;
  const exId = btn.dataset.ex;

  switch (a) {
    // Program
    case 'addday':
      state.days.push({
        id: uid(),
        name: 'День ' + (state.days.length + 1),
        exercises: [],
      });
      save();
      requestRender();
      break;
    case 'delday':
      if (confirm('Удалить день со всеми упражнениями?')) {
        state.days = state.days.filter((d) => d.id !== dayId);
        save();
        requestRender();
      }
      break;
    case 'addex': openExerciseModal(dayId, null); break;
    case 'editex': openExerciseModal(dayId, exId); break;
    case 'delex': {
      const day = state.days.find((d) => d.id === dayId);
      if (day && confirm('Удалить упражнение?')) {
        day.exercises = day.exercises.filter((x) => x.id !== exId);
        save();
        requestRender();
      }
      break;
    }

    // Workout
    case 'start':
    case 'restart': startWorkout(dayId); break;
    case 'go-program': setTab('program'); break;
    case 'complete-set': completeSet(); break;
    case 'skip-rest': finishRest(true); break;
    case 'adjust': adjustRest(parseInt(btn.dataset.delta, 10)); break;

    // Interval
    case 'preset': applyPreset(btn.dataset.w, btn.dataset.r, btn.dataset.n); break;
    case 'int-start': startInterval(); break;
    case 'int-close': closeInterval(); break;
    case 'int-reset': resetInterval(); break;
    case 'int-toggle': toggleInterval(); break;

    // History
    case 'delhist': deleteHistory(btn.dataset.id); break;

    // Settings
    case 'toggle-theme': toggleTheme(); break;
    case 'toggle-sound': toggleSound(); break;
    case 'toggle-vibration': toggleVibration(); break;
    case 'export': exportData(); break;
    case 'import-trigger': document.getElementById('import-file').click(); break;
    case 'clear-history': clearHistory(); break;
    case 'clear-all': clearAll(); break;
  }
}

function onChange(e) {
  const input = e.target.closest('.day-name');
  if (input) {
    const day = state.days.find((d) => d.id === input.dataset.day);
    if (day) {
      day.name = input.value.trim() || 'Без названия';
      save();
    }
    return;
  }
  if (e.target.id === 'import-file' && e.target.files && e.target.files[0]) {
    importData(e.target.files[0]);
    e.target.value = '';
  }
}