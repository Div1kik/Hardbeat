import { state, save } from '../state.js';
import { uid } from '../utils.js';
import { LIBRARY } from '../library.js';
import { ui } from '../ui-state.js';
import { requestRender } from '../render-hook.js';

let modal, fName, fSets, fReps, fWeight, fRest, fTechnique;

export function initModal() {
  modal = document.getElementById('modal');
  fName = document.getElementById('f-name');
  fSets = document.getElementById('f-sets');
  fReps = document.getElementById('f-reps');
  fWeight = document.getElementById('f-weight');
  fRest = document.getElementById('f-rest');
  fTechnique = document.getElementById('f-technique');

  document.getElementById('modal-save').addEventListener('click', saveExercise);
  document.getElementById('modal-cancel').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  fTechnique.addEventListener('input', () => { ui.techTouched = true; });
  fName.addEventListener('input', () => {
    if (ui.techTouched) return;
    const lib = LIBRARY.find(
      (l) => l.name.toLowerCase() === fName.value.trim().toLowerCase()
    );
    if (lib) fTechnique.value = lib.technique;
  });
}

export function openExerciseModal(dayId, exId) {
  ui.editCtx = { dayId, exId };
  const day = state.days.find((d) => d.id === dayId);
  const ex = exId ? day.exercises.find((e) => e.id === exId) : null;

  document.getElementById('modal-title').textContent = ex
    ? 'Редактировать упражнение'
    : 'Новое упражнение';
  fName.value = ex ? ex.name : '';
  fSets.value = ex ? ex.sets : 3;
  fReps.value = ex ? ex.reps : 10;
  fWeight.value = ex ? ex.weight : 0;
  fRest.value = ex ? ex.rest : 90;
  fTechnique.value = ex ? ex.technique : '';
  ui.techTouched = !!ex;

  modal.classList.remove('hidden');
  setTimeout(() => fName.focus(), 100);
}

export function closeModal() {
  if (modal) modal.classList.add('hidden');
}

export function saveExercise() {
  const day = state.days.find((d) => d.id === ui.editCtx.dayId);
  if (!day) { closeModal(); return; }

  const data = {
    name: fName.value.trim() || 'Упражнение',
    sets: Math.max(1, parseInt(fSets.value) || 1),
    reps: Math.max(1, parseInt(fReps.value) || 1),
    weight: Math.max(0, parseFloat(fWeight.value) || 0),
    rest: Math.max(0, parseInt(fRest.value) || 0),
    technique: fTechnique.value.trim(),
  };

  if (ui.editCtx.exId) {
    Object.assign(day.exercises.find((e) => e.id === ui.editCtx.exId), data);
  } else {
    day.exercises.push({ id: uid(), ...data });
  }
  save();
  closeModal();
  requestRender();
}