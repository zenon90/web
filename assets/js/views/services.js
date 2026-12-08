/**
 * Zenon — services page. Each service opens a request form that is stored for the
 * developer and shown in the control panel.
 */
import { t } from '../i18n.js';
import { icon, esc, openModal, toast } from '../ui.js';
import { authState } from '../auth.js';
import { SERVICE_TYPES, addDocData, COL } from '../store.js';

export async function renderServices({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('services.title'))}</h1>
      <p class="page-head__sub">${esc(t('services.subtitle'))}</p>
    </header>

    <section class="grid grid--cards">
      ${SERVICE_TYPES.map((service) => `
        <article class="card card--pad service-card">
          <span class="card__icon">${icon(service.icon, 24)}</span>
          <h2 class="card__title">${esc(t(service.labelKey))}</h2>
          <p class="card__text">${esc(t(service.textKey))}</p>
          <button type="button" class="btn btn--primary btn--block" data-request="${esc(service.id)}">
            ${icon('send', 17)}<span>${esc(t('services.request'))}</span>
          </button>
        </article>`).join('')}
    </section>

    <section class="card card--pad section">
      <h2 class="section__title">${esc(t('services.process'))}</h2>
      <ol class="steps">
        <li><span class="steps__num">1</span><p>${esc(t('services.step1'))}</p></li>
        <li><span class="steps__num">2</span><p>${esc(t('services.step2'))}</p></li>
        <li><span class="steps__num">3</span><p>${esc(t('services.step3'))}</p></li>
      </ol>
    </section>`;

  root.querySelectorAll('[data-request]').forEach((button) => {
    button.addEventListener('click', () => openRequest(button.dataset.request));
  });
}

async function openRequest(type) {
  const service = SERVICE_TYPES.find((item) => item.id === type);
  const form = await openModal({
    title: `${t('services.form.title')} — ${t(service ? service.labelKey : 'nav.services')}`,
    submitLabel: t('services.form.send'),
    body: `
      <label class="field">
        <span class="field__label">${esc(t('services.form.name'))}</span>
        <input class="input" name="name" maxlength="60" required
               value="${esc(authState.profile?.name || '')}" />
      </label>
      <label class="field">
        <span class="field__label">${esc(t('services.form.description'))}</span>
        <textarea class="textarea" name="description" rows="5" maxlength="1200" required></textarea>
      </label>
      <label class="field">
        <span class="field__label">${esc(t('services.form.email'))}</span>
        <input class="input" name="email" type="email" dir="ltr" maxlength="120"
               value="${esc(authState.user?.email || '')}" />
      </label>`,
    onSubmit: async (formEl) => {
      const name = formEl.name.value.trim();
      const description = formEl.description.value.trim();
      if (!name || description.length < 10) {
        toast(t('services.form.needFields'), 'error');
        return false;
      }
      try {
        await addDocData(COL.requests, {
          type,
          name,
          description,
          email: formEl.email.value.trim(),
          uid: authState.user?.uid || '',
          username: authState.profile?.username || '',
          status: 'new',
          createdAt: new Date().toISOString()
        });
        toast(t('services.form.sent'), 'success');
        return true;
      } catch {
        toast(t('auth.notConfigured'), 'error');
        return false;
      }
    }
  });
  return form;
}
