/**
 * Zenon — control panel. Developer only: user table with account control, service
 * requests, programmer badge requests and the assistant knowledge editor.
 */
import { t, formatDate } from '../i18n.js';
import { icon, esc, toast, confirmDialog, emptyState, loadingBlock, avatarHtml } from '../ui.js';
import { authState, isDev } from '../auth.js';
import {
  COL, listDocs, listUsers, deleteUserDoc, updateUserDoc, listProgrammerRequests,
  getAssistantSettings, saveAssistantSettings
} from '../store.js';

let tab = 'users';
let cache = { users: [], requests: [], badges: [], settings: {} };

export async function renderAdmin({ root }) {
  if (!isDev()) {
    root.innerHTML = emptyState(t('admin.devOnly'));
    return;
  }
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('admin.title'))}</h1>
      <p class="page-head__sub">${esc(t('admin.subtitle'))}</p>
    </header>
    <div class="tabs" role="tablist">
      <button type="button" class="tab is-active" data-tab="users">${icon('user', 16)}<span>${esc(t('admin.users'))}</span></button>
      <button type="button" class="tab" data-tab="requests">${icon('send', 16)}<span>${esc(t('admin.requests'))}</span></button>
      <button type="button" class="tab" data-tab="badges">${icon('code', 16)}<span>${esc(t('admin.badges'))}</span></button>
      <button type="button" class="tab" data-tab="assistant">${icon('sparkle', 16)}<span>${esc(t('admin.assistant'))}</span></button>
    </div>
    <div class="stack" data-panel>${loadingBlock()}</div>`;

  root.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      tab = button.dataset.tab;
      root.querySelectorAll('[data-tab]').forEach((node) => node.classList.toggle('is-active', node === button));
      drawPanel(root);
    });
  });

  await loadAll();
  drawPanel(root);
}

async function loadAll() {
  try {
    const [users, requests, badges, settings] = await Promise.all([
      listUsers().catch(() => []),
      listDocs(COL.requests, { orderBy: 'createdAt', orderDir: 'desc', limit: 80 }).catch(() => []),
      listProgrammerRequests().catch(() => []),
      getAssistantSettings().catch(() => ({}))
    ]);
    cache = { users, requests, badges, settings: settings || {} };
  } catch {
    cache = { users: [], requests: [], badges: [], settings: {} };
  }
}

function drawPanel(root) {
  const panel = root.querySelector('[data-panel]');
  if (!panel) return;
  if (tab === 'users') panel.innerHTML = usersPanel();
  else if (tab === 'requests') panel.innerHTML = requestsPanel();
  else if (tab === 'badges') panel.innerHTML = badgesPanel();
  else panel.innerHTML = assistantPanel();
  bindPanel(root, panel);
}

function usersPanel() {
  const rows = cache.users.filter((user) => !user.deleted);
  if (!rows.length) return emptyState(t('admin.noUsers'));
  return `
    <section class="card card--pad">
      <div class="spread">
        <h2 class="card__title">${esc(t('admin.users'))}</h2>
        <span class="chip">${esc(t('admin.count'))}: ${rows.length}</span>
      </div>
      <label class="field">
        <input class="input" data-search placeholder="${esc(t('admin.search'))}" />
      </label>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>${esc(t('admin.username'))}</th>
              <th>${esc(t('admin.control'))}</th>
            </tr>
          </thead>
          <tbody data-rows>
            ${rows.map((user) => userRow(user)).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

function userRow(user) {
  return `
    <tr data-user="${esc(user.uid || user.id)}" data-name="${esc((user.username || '').toLowerCase())}">
      <td>
        <span class="user-cell">
          ${avatarHtml(user, 'sm')}
          <span>
            <strong>${esc(user.name || user.username || '')}</strong>
            <span class="muted small" dir="ltr">@${esc(user.username || '')}</span>
          </span>
        </span>
      </td>
      <td>
        <a class="btn btn--ghost btn--sm" href="/u/${encodeURIComponent(user.username || '')}">
          ${icon('user', 15)}<span>${esc(t('admin.control.open'))}</span>
        </a>
      </td>
    </tr>`;
}

function requestsPanel() {
  if (!cache.requests.length) return emptyState(t('admin.requests.empty'));
  return `
    <section class="card card--pad">
      <h2 class="card__title">${esc(t('admin.requests'))}</h2>
      <div class="stack">
        ${cache.requests.map((request) => `
          <article class="card card--soft card--pad">
            <div class="spread">
              <strong>${esc(request.name || '')}</strong>
              <span class="muted small">${esc(request.serviceLabel || request.service || '')}</span>
            </div>
            <p class="card__text">${esc(request.description || '')}</p>
            <p class="muted small">
              ${esc(request.email || request.username || '')} · ${esc(formatDate(request.createdAt))}
            </p>
            <button type="button" class="btn btn--ghost btn--sm" data-request-done="${esc(request.id)}">
              ${icon('check', 15)}<span>${esc(t('admin.approve'))}</span>
            </button>
          </article>`).join('')}
      </div>
    </section>`;
}

function badgesPanel() {
  if (!cache.badges.length) return emptyState(t('admin.requests.empty'));
  return `
    <section class="card card--pad">
      <h2 class="card__title">${esc(t('admin.badges'))}</h2>
      <div class="stack">
        ${cache.badges.map((user) => `
          <article class="card card--soft card--pad">
            <div class="spread">
              <span class="user-cell">
                ${avatarHtml(user, 'sm')}
                <span><strong>${esc(user.name || '')}</strong>
                <span class="muted small" dir="ltr">@${esc(user.username || '')}</span></span>
              </span>
              <div class="btn-row">
                <button type="button" class="btn btn--primary btn--sm" data-badge-approve="${esc(user.uid || user.id)}">
                  ${esc(t('admin.approve'))}
                </button>
                <button type="button" class="btn btn--ghost btn--sm" data-badge-reject="${esc(user.uid || user.id)}">
                  ${esc(t('admin.reject'))}
                </button>
              </div>
            </div>
          </article>`).join('')}
      </div>
    </section>`;
}

function assistantPanel() {
  return `
    <section class="card card--pad">
      <h2 class="card__title">${esc(t('admin.assistant.knowledge'))}</h2>
      <p class="muted small">${esc(t('admin.assistant.hint'))}</p>
      <form class="stack" data-assistant>
        <label class="field">
          <span class="field__label">${esc(t('admin.assistant.knowledge'))}</span>
          <textarea class="textarea" name="knowledge" rows="10" maxlength="12000">${esc(cache.settings.knowledge || '')}</textarea>
        </label>
        <label class="field">
          <span class="field__label">${esc(t('admin.assistant.model'))}</span>
          <input class="input" name="model" dir="ltr" maxlength="60" value="${esc(cache.settings.model || '')}" />
        </label>
        <button class="btn btn--primary" type="submit">${icon('check', 16)}<span>${esc(t('admin.assistant.save'))}</span></button>
      </form>
    </section>`;
}

function bindPanel(root, panel) {
  const search = panel.querySelector('[data-search]');
  search?.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    panel.querySelectorAll('[data-user]').forEach((row) => {
      row.hidden = Boolean(term) && !row.dataset.name.includes(term);
    });
  });

  panel.querySelectorAll('[data-request-done]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await updateDocDataSafe(COL.requests, button.dataset.requestDone, { status: 'done' });
        button.closest('article')?.remove();
        toast(t('common.saved'), 'success');
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });

  panel.querySelectorAll('[data-badge-approve]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await updateUserDoc(button.dataset.badgeApprove, { programmer: true, programmerRequest: 'approved' });
        button.closest('article')?.remove();
        toast(t('common.saved'), 'success');
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });

  panel.querySelectorAll('[data-badge-reject]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await updateUserDoc(button.dataset.badgeReject, { programmer: false, programmerRequest: 'rejected' });
        button.closest('article')?.remove();
        toast(t('common.saved'), 'success');
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });

  panel.querySelector('[data-assistant]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      const data = { knowledge: form.knowledge.value.trim(), model: form.model.value.trim() };
      await saveAssistantSettings(data);
      cache.settings = { ...cache.settings, ...data };
      toast(t('admin.assistant.saved'), 'success');
    } catch {
      toast(t('common.error'), 'error');
    }
  });
}

/** Kept local so the admin panel can mark a request without importing extra APIs. */
async function updateDocDataSafe(collection, id, data) {
  const { updateDocData } = await import('../store.js');
  return updateDocData(collection, id, data);
}
