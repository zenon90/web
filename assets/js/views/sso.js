/**
 * Zenon — SSO hand-off page used by external sites and apps.
 * /sso?key=z90_...&redirect=https://app.example/callback&state=xyz
 * After the visitor confirms with a Zenon account we return a signed token that
 * the partner verifies with its own API key (HMAC-SHA256).
 */
import { t } from '../i18n.js';
import { icon, esc, toast } from '../ui.js';
import { authState, isSignedIn } from '../auth.js';
import { avatarHtml } from '../ui.js';
import { findApiKey } from '../store.js';

const params = () => new URLSearchParams(location.search);

function b64url(bytes) {
  let binary = '';
  new Uint8Array(bytes).forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sign(key, payload) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(payload));
  return [...new Uint8Array(mac)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function renderSso({ root, rerender }) {
  const query = params();
  const key = (query.get('key') || '').trim();
  const redirect = query.get('redirect') || '';
  const state = query.get('state') || '';

  if (!key) {
    root.innerHTML = message(t('sso.missingKey'));
    return;
  }
  if (redirect && !/^https?:\/\//i.test(redirect)) {
    root.innerHTML = message(t('sso.badRedirect'));
    return;
  }

  let record = null;
  try {
    record = await findApiKey(key);
  } catch {
    record = null;
  }
  if (!record) {
    root.innerHTML = message(t('sso.badKey'));
    return;
  }

  if (!isSignedIn()) {
    root.innerHTML = `
      <section class="card card--pad stack sso">
        <span class="sso__badge">${icon('code', 16)}<span>zenon90 API</span></span>
        <h1 class="page-head__title">${esc(t('sso.title'))}</h1>
        <p class="muted">${esc(t('sso.needAccount'))}</p>
        <div class="stack stack--tight">
          <a class="btn btn--primary" href="/auth?next=${encodeURIComponent(location.pathname + location.search)}">
            ${icon('user', 16)}<span>${esc(t('sso.pickAccount'))}</span>
          </a>
          <a class="btn btn--ghost" href="/auth?mode=signup&next=${encodeURIComponent(location.pathname + location.search)}">
            ${esc(t('sso.createAccount'))}
          </a>
        </div>
        <p class="muted small">${esc(t('sso.returnHint'))}</p>
      </section>`;
    return;
  }

  const profile = authState.profile || {};
  root.innerHTML = `
    <section class="card card--pad stack sso">
      <span class="sso__badge">${icon('code', 16)}<span>zenon90 API</span></span>
      <h1 class="page-head__title">${esc(t('sso.confirm'))}</h1>
      <div class="user-cell">
        ${avatarHtml(profile, 'md')}
        <span>
          <strong>${esc(profile.name || '')}</strong>
          <span class="muted small" dir="ltr">@${esc(profile.username || '')}</span>
        </span>
      </div>
      <p class="muted small">${esc(t('sso.scope'))}</p>
      <div class="stack stack--tight">
        <button type="button" class="btn btn--primary" data-continue>
          ${icon('check', 16)}<span>${esc(t('sso.continue'))}</span>
        </button>
        <a class="btn btn--ghost" href="/">${esc(t('common.cancel'))}</a>
      </div>
    </section>`;

  root.querySelector('[data-continue]').addEventListener('click', async () => {
    const button = root.querySelector('[data-continue]');
    button.disabled = true;
    try {
      const payload = b64url(new TextEncoder().encode(JSON.stringify({
        uid: authState.user.uid,
        username: profile.username || '',
        name: profile.name || '',
        photoURL: profile.photoURL || '',
        iat: Date.now(),
        iss: 'zenon90'
      })));
      const signature = await sign(key, payload);
      const token = `${payload}.${signature}`;
      if (redirect) {
        const target = new URL(redirect);
        target.searchParams.set('zenon_token', token);
        if (state) target.searchParams.set('state', state);
        location.replace(target.toString());
        return;
      }
      root.innerHTML = `
        <section class="card card--pad stack">
          <h1 class="page-head__title">${esc(t('sso.token'))}</h1>
          <pre class="code" dir="ltr">${esc(token)}</pre>
          <p class="muted small">${esc(t('sso.tokenHint'))}</p>
        </section>`;
    } catch (error) {
      toast(error?.message || t('common.error'), 'error');
      button.disabled = false;
    }
  });

  // keep the page fresh if the visitor signs in from another tab
  if (!isSignedIn()) rerender();
}

function message(text) {
  return `
    <section class="card card--pad stack">
      <h1 class="page-head__title">${esc(t('sso.title'))}</h1>
      <p class="muted">${esc(text)}</p>
      <a class="btn btn--ghost" href="/">${esc(t('nav.home'))}</a>
    </section>`;
}
