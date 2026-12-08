/**
 * Zenon — page bootstrap shared by every page.
 * Handles language, shell, auth readiness, re-render on language/role change and
 * the global floating widgets (music + smart assistant).
 */
import { initLang, t } from './i18n.js';
import { mountShell, setPageTitle, applyFavicon, refreshShell } from './layout.js';
import { initAuth, authState, onAuthChange } from './auth.js';
import { initMusic } from './music.js';
import { initAssistant } from './assistant.js';
import { loadingBlock, esc } from './ui.js';

let shellMounted = false;

export async function mountPage({ page, title, render, requiresAuth = false }) {
  initLang();
  applyFavicon();
  mountShell();
  shellMounted = true;
  const titleText = () => (typeof title === 'function' ? title() : title);
  setPageTitle(titleText());

  const root = document.getElementById('page') || document.body;
  let running = false;
  let queued = false;

  const run = async (silent = false) => {
    if (running) {
      queued = true;
      return;
    }
    running = true;
    if (!silent) root.innerHTML = loadingBlock();
    try {
      await render({ root, auth: authState, page, rerender: () => run(true) });
    } catch (error) {
      console.error(error);
      root.innerHTML = `
        <div class="card card--pad stack">
          <h2 class="section__title">${esc(t('common.error'))}</h2>
          <p class="muted small">${esc(error?.message || '')}</p>
          <button type="button" class="btn btn--primary" data-retry>${esc(t('common.retry'))}</button>
        </div>`;
      root.querySelector('[data-retry]')?.addEventListener('click', () => run(false));
    } finally {
      running = false;
      if (queued) {
        queued = false;
        run(true);
      }
    }
  };

  await initAuth();
  if (requiresAuth && !authState.user) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace(`/auth?next=${next}`);
    return;
  }

  await run(false);

  let firstAuth = true;
  let lastKey = '';
  onAuthChange((state) => {
    const key = `${state.user?.uid || ''}:${state.profile?.role || ''}:${state.profile?.programmer ? 1 : 0}:${state.profile?.banned ? 1 : 0}`;
    if (firstAuth) {
      firstAuth = false;
      lastKey = key;
      return;
    }
    if (key === lastKey) return;
    lastKey = key;
    run(true);
  });

  document.addEventListener('zenon:lang', () => {
    setPageTitle(titleText());
    refreshShell();
    run(true);
  });

  initMusic();
  initAssistant();
  document.documentElement.classList.add('is-ready');
}

/** Small helper for pages: attach one delegated click handler. */
export function onClick(root, selector, handler) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest(selector);
    if (target && root.contains(target)) {
      event.preventDefault();
      handler(target, event);
    }
  });
}

export function qs(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

export function go(path) {
  location.href = path;
}
