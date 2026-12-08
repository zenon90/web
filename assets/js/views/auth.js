/**
 * Zenon — sign in, sign up, email verification, password reset and account
 * completion. Username/password, Google and Apple are supported.
 */
import { t } from '../i18n.js';
import { icon, esc, toast } from '../ui.js';
import {
  authState, initAuth, signInWithUsername, beginEmailSignup, resendVerification,
  refreshVerification, signInWithProvider, completeAccount, requestPasswordReset,
  resetForOAuthUser, validateName, validateUsername
} from '../auth.js';

let mode = 'signin';
let pendingEmail = '';

export async function renderAuth({ root }) {
  await initAuth();
  const params = new URLSearchParams(location.search);
  if (params.get('mode') === 'signup') mode = 'signup';
  if (params.get('reset') === '1') mode = 'reset';
  if (params.get('verified') === '1') mode = 'verify';
  root.innerHTML = `<div class="auth-wrap" data-auth>${authScreen()}</div>`;
  bind(root);
}

function authScreen() {
  if (authState.user && !authState.profile) return completeScreen();
  if (mode === 'verify') return verifyScreen();
  if (mode === 'reset') return resetScreen();
  if (mode === 'complete') return completeScreen();
  return signScreen();
}

function signScreen() {
  const signup = mode === 'signup';
  return `
    <section class="card card--pad-lg auth-card">
      <div class="auth-card__head">
        <span class="brand__mark">${icon('sparkle', 22)}</span>
        <h1 class="page-head__title">${esc(signup ? t('auth.signUp') : t('auth.title'))}</h1>
        <p class="muted">${esc(t('auth.subtitle'))}</p>
      </div>

      <div class="stack">
        <button type="button" class="btn btn--ghost btn--block" data-provider="google">
          ${icon('globe', 17)}<span>${esc(t('auth.google'))}</span>
        </button>
        <button type="button" class="btn btn--ghost btn--block" data-provider="apple">
          ${icon('apple', 17)}<span>${esc(t('auth.apple'))}</span>
        </button>
      </div>

      <div class="divider"><span>${esc(t('common.or'))}</span></div>

      <form class="stack" data-signin>
        ${signup ? `
          <label class="field">
            <span class="field__label">${esc(t('auth.email'))}</span>
            <input class="input" type="email" name="email" dir="ltr" required autocomplete="email" />
          </label>
          <label class="field">
            <span class="field__label">${esc(t('auth.password'))}</span>
            <input class="input" type="password" name="password" required minlength="8" autocomplete="new-password" />
          </label>` : `
          <label class="field">
            <span class="field__label">${esc(t('auth.username'))}</span>
            <input class="input" name="username" required autocomplete="username" maxlength="60" />
          </label>
          <label class="field">
            <span class="field__label">${esc(t('auth.password'))}</span>
            <input class="input" type="password" name="password" required autocomplete="current-password" />
          </label>`}
        <button class="btn btn--primary btn--block" type="submit">
          ${icon('check', 17)}<span>${esc(signup ? t('auth.emailFlow') : t('auth.signIn'))}</span>
        </button>
      </form>

      <div class="auth-card__foot">
        <button type="button" class="link-btn" data-forgot>${esc(t('auth.forgot'))}</button>
        <button type="button" class="link-btn" data-toggle>
          ${esc(signup ? t('auth.title') : t('auth.signUp'))}
        </button>
      </div>
    </section>`;
}

function verifyScreen() {
  return `
    <section class="card card--pad-lg auth-card">
      <h1 class="page-head__title">${esc(t('auth.verifyTitle'))}</h1>
      <p class="muted">${esc(t('auth.verifyHint'))}</p>
      <form class="stack" data-verify>
        <label class="field">
          <span class="field__label">${esc(t('auth.code'))}</span>
          <input class="input" name="code" dir="ltr" maxlength="10" autocomplete="one-time-code" />
        </label>
        <button class="btn btn--primary btn--block" type="submit">${esc(t('auth.verify'))}</button>
      </form>
      <div class="auth-card__foot">
        <button type="button" class="link-btn" data-resend>${esc(t('auth.resend'))}</button>
      </div>
      <p class="muted small">${esc(pendingEmail || authState.user?.email || '')}</p>
    </section>`;
}

function completeScreen() {
  return `
    <section class="card card--pad-lg auth-card">
      <h1 class="page-head__title">${esc(t('auth.completeTitle'))}</h1>
      <p class="muted">${esc(t('auth.completeHint'))}</p>
      <form class="stack" data-complete>
        <label class="field">
          <span class="field__label">${esc(t('auth.username'))}</span>
          <input class="input" name="username" dir="ltr" maxlength="15" required />
          <span class="field__hint">${esc(t('auth.usernameHint'))}</span>
        </label>
        <label class="field">
          <span class="field__label">${esc(t('auth.name'))}</span>
          <input class="input" name="name" maxlength="35" required />
          <span class="field__hint">${esc(t('auth.nameHint'))}</span>
        </label>
        <label class="field">
          <span class="field__label">${esc(t('auth.password'))}</span>
          <input class="input" type="password" name="password" minlength="8" autocomplete="new-password" />
        </label>
        <button class="btn btn--primary btn--block" type="submit">${esc(t('auth.signUp'))}</button>
      </form>
    </section>`;
}

function resetScreen() {
  return `
    <section class="card card--pad-lg auth-card">
      <h1 class="page-head__title">${esc(t('auth.resetTitle'))}</h1>
      <p class="muted">${esc(t('auth.subtitle'))}</p>
      <form class="stack" data-reset>
        <label class="field">
          <span class="field__label">${esc(t('auth.email'))}</span>
          <input class="input" type="email" name="email" dir="ltr" required />
        </label>
        <button class="btn btn--primary btn--block" type="submit">${esc(t('auth.resetSend'))}</button>
      </form>
      <div class="divider"><span>${esc(t('common.or'))}</span></div>
      <div class="stack">
        <button type="button" class="btn btn--ghost btn--block" data-provider="google">
          ${icon('globe', 17)}<span>${esc(t('auth.google'))}</span>
        </button>
        <button type="button" class="btn btn--ghost btn--block" data-provider="apple">
          ${icon('apple', 17)}<span>${esc(t('auth.apple'))}</span>
        </button>
      </div>
      <form class="stack" data-oauth-reset hidden>
        <label class="field">
          <span class="field__label">${esc(t('auth.password'))}</span>
          <input class="input" type="password" name="password" minlength="8" />
        </label>
        <button class="btn btn--primary btn--block" type="submit">${esc(t('auth.resetTitle'))}</button>
      </form>
    </section>`;
}

function rerender(root) {
  const host = root.querySelector('[data-auth]');
  if (host) host.innerHTML = authScreen();
  bind(root);
}

function bind(root) {
  const form = root.querySelector('[data-signin]');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      if (mode === 'signup') {
        const email = form.email.value.trim();
        const password = form.password.value;
        if (password.length < 8) {
          toast(t('auth.error.generic'), 'error');
          return;
        }
        pendingEmail = email;
        await beginEmailSignup(email, password);
        mode = 'complete';
        toast(t('auth.verifyHint'), 'success');
        rerender(root);
      } else {
        await signInWithUsername(form.username.value, form.password.value);
        const next = new URLSearchParams(location.search).get('next');
        location.href = next || '/';
      }
    } catch (error) {
      toast(authError(error), 'error');
    } finally {
      submit.disabled = false;
    }
  });

  root.querySelectorAll('[data-provider]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await signInWithProvider(button.dataset.provider);
        const next = new URLSearchParams(location.search).get('next');
        location.href = next || '/';
      } catch (error) {
        toast(authError(error), 'error');
      }
    });
  });

  root.querySelector('[data-toggle]')?.addEventListener('click', () => {
    mode = mode === 'signup' ? 'signin' : 'signup';
    rerender(root);
  });

  root.querySelector('[data-forgot]')?.addEventListener('click', () => {
    mode = 'reset';
    rerender(root);
  });

  root.querySelector('[data-verify]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const verified = await refreshVerification();
      if (verified) {
        mode = authState.profile ? 'signin' : 'complete';
        rerender(root);
      } else {
        toast(t('auth.error.generic'), 'error');
      }
    } catch (error) {
      toast(authError(error), 'error');
    }
  });

  root.querySelector('[data-resend]')?.addEventListener('click', async () => {
    try {
      await resendVerification();
      toast(t('auth.verifyHint'), 'success');
    } catch (error) {
      toast(authError(error), 'error');
    }
  });

  root.querySelector('[data-complete]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const username = formEl.username.value.trim();
    const name = formEl.name.value.trim();
    const usernameError = validateUsername(username);
    if (usernameError) {
      toast(t(usernameError), 'error');
      return;
    }
    const nameError = validateName(name);
    if (nameError) {
      toast(t(nameError), 'error');
      return;
    }
    try {
      await completeAccount({ username, name, password: formEl.password.value });
      location.href = '/';
    } catch (error) {
      toast(error?.key ? t(error.key) : authError(error), 'error');
    }
  });

  root.querySelector('[data-reset]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = event.currentTarget.email.value.trim();
    try {
      await requestPasswordReset(email);
      toast(t('auth.resetSent'), 'success');
    } catch (error) {
      toast(authError(error), 'error');
    }
  });

  const oauthReset = root.querySelector('[data-oauth-reset]');
  if (oauthReset) {
    const providers = root.querySelectorAll('[data-provider]');
    providers.forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          await signInWithProvider(button.dataset.provider);
          oauthReset.hidden = false;
        } catch (error) {
          toast(authError(error), 'error');
        }
      });
    });
    oauthReset.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await resetForOAuthUser(event.currentTarget.password.value);
        toast(t('profile.saved'), 'success');
        location.href = '/';
      } catch (error) {
        toast(error?.key ? t(error.key) : authError(error), 'error');
      }
    });
  }
}

function authError(error) {
  const code = String(error?.code || error?.message || '');
  if (code.includes('user-not-found') || code.includes('wrong-password') || code.includes('invalid-credential')) {
    return t('auth.error.generic');
  }
  if (code.includes('email-already-in-use')) return t('auth.error.emailTaken');
  if (code.includes('popup-closed')) return t('auth.error.generic');
  if (code.includes('operation-not-allowed')) return t('auth.notConfigured');
  if (code.includes('username-taken')) return t('auth.error.usernameTaken');
  return t('auth.error.generic');
}
