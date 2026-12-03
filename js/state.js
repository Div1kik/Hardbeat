export const LS_KEY = 'gym_builder_v2';

export function DEFAULT_STATE() {
  return {
    days: [],
    history: [],
    settings: {
      theme: 'dark',
      sound: true,
      vibration: true,
      intWork: 40, intRest: 20, intRounds: 8, intPrep: 5,
    },
  };
}

export const state = DEFAULT_STATE();

export function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

export function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const def = DEFAULT_STATE();
      state.days = Array.isArray(parsed.days) ? parsed.days : [];
      state.history = Array.isArray(parsed.history) ? parsed.history : [];
      state.settings = { ...def.settings, ...(parsed.settings || {}) };
    }
  } catch (e) {
    console.warn('load failed', e);
  }
  if (!Array.isArray(state.days)) state.days = [];
  if (!Array.isArray(state.history)) state.history = [];
  applyTheme();
}

export function applyTheme() {
  document.body.dataset.theme = state.settings.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.content = state.settings.theme === 'light' ? '#f5f6fa' : '#0f1115';
  }
}

export function resetAll() {
  const def = DEFAULT_STATE();
  state.days = def.days;
  state.history = def.history;
  state.settings = def.settings;
  applyTheme();
}