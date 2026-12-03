import { load } from './state.js';
import { render } from './app.js';
import { setRender } from './render-hook.js';
import { initHandlers } from './handlers.js';
import { initModal } from './ui/modal.js';
import { populateDatalist } from './library.js';
import { updateNav } from './ui-state.js';

load();
setRender(render);
initHandlers();
initModal();
populateDatalist();
updateNav('program');
render();

// PWA: регистрация service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => {
      console.warn('SW registration failed:', e);
    });
  });
}