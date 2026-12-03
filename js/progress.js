import { state } from './state.js';

export function findLastLog(exerciseName) {
  const target = exerciseName.toLowerCase();
  for (let i = state.history.length - 1; i >= 0; i--) {
    const ex = state.history[i].exercises.find(
      (e) => e.name.toLowerCase() === target
    );
    if (ex && ex.sets && ex.sets.length) {
      return { entry: state.history[i], exercise: ex };
    }
  }
  return null;
}

export function setDefaultsForExercise(ex) {
  const last = findLastLog(ex.name);
  if (!last) {
    return { weight: ex.weight || 0, reps: ex.reps, hint: null };
  }
  const lastSet = last.exercise.sets[last.exercise.sets.length - 1];
  const allDone = last.exercise.sets.every((s) => s.reps >= ex.reps);
  const suggested = allDone
    ? Math.round((lastSet.weight + 2.5) * 2) / 2
    : lastSet.weight;
  return {
    weight: suggested,
    reps: ex.reps,
    hint: {
      prev: `${lastSet.weight} кг × ${lastSet.reps}`,
      suggest: allDone && lastSet.weight >= 0 ? suggested : null,
      date: last.entry.date,
    },
  };
}