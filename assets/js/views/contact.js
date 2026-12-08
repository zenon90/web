/**
 * Zenon — direct contact page. Every channel is rendered as an app icon card.
 */
import { t } from '../i18n.js';
import { icon, esc, copyText, toast } from '../ui.js';
import { CONFIG } from '../config.js';

const CHANNELS = [
  { id: 'whatsapp', key: 'contact.whatsapp', icon: 'whatsapp', href: CONFIG.links.whatsapp, value: 'wa.me/201117092028' },
  { id: 'telegram', key: 'contact.telegram', icon: 'telegram', href: CONFIG.links.telegram, value: '@201117092028' },
  { id: 'email', key: 'contact.email', icon: 'gmail', href: `mailto:${CONFIG.links.email}`, value: CONFIG.links.email },
  { id: 'facebook', key: 'contact.facebook', icon: 'facebook', href: CONFIG.links.facebook, value: 'facebook.com' },
  { id: 'instagram', key: 'contact.instagram', icon: 'instagram', href: CONFIG.links.instagram, value: '@zenon_v90' }
];

export async function renderContact({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('contact.title'))}</h1>
      <p class="page-head__sub">${esc(t('contact.subtitle'))}</p>
    </header>

    <section class="grid grid--cards">
      ${CHANNELS.map((channel) => `
        <a class="card card--link channel-card channel-card--${channel.id}" href="${esc(channel.href)}" target="_blank" rel="noopener">
          <span class="channel-card__icon">${icon(channel.icon, 26)}</span>
          <span class="channel-card__meta">
            <strong>${esc(t(channel.key))}</strong>
            <span dir="ltr">${esc(channel.value)}</span>
          </span>
          <span class="card__go">${icon('arrow', 18)}</span>
        </a>`).join('')}
    </section>

    <section class="card card--pad section">
      <div class="spread">
        <div class="stack">
          <h2 class="section__title">${esc(t('contact.note'))}</h2>
          <p class="muted small" dir="ltr">${esc(CONFIG.links.email)}</p>
        </div>
        <button type="button" class="btn btn--ghost" data-copy-email>
          ${icon('copy', 17)}<span>${esc(t('common.copy'))}</span>
        </button>
      </div>
    </section>`;

  root.querySelector('[data-copy-email]')?.addEventListener('click', async () => {
    const done = await copyText(CONFIG.links.email);
    toast(done ? t('common.copied') : t('common.error'), done ? 'success' : 'error');
  });
}
