import { ui } from './ui-state.js';
import { renderProgram } from './ui/program.js';
import { renderWorkout } from './ui/workout.js';
import { renderTimer } from './ui/timer.js';
import { renderHistory } from './ui/history.js';
import { renderSettings } from './ui/settings.js';

export function render() {
  const el = document.getElementById('view');
  if (!el) return;
  if (ui.workout) return renderWorkout(el);
  switch (ui.tab) {
    case 'program': return renderProgram(el);
    case 'timer':   return renderTimer(el);
    case 'history': return renderHistory(el);
    case 'settings':return renderSettings(el);
  }
}