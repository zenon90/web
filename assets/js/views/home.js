/**
 * Zenon — home page: hero + the six navigation cards (plus the developer's
 * control panel card and the API platform card for programmer accounts).
 */
import { t } from '../i18n.js';
import { icon, esc } from '../ui.js';
import { isDev, isProgrammer } from '../auth.js';
import * as store from '../store.js';

const CARDS = [
  { href: '/updates', icon: 'sparkle', title: 'home.cards.updates.title', text: 'home.cards.updates.text' },
  { href: '/works', icon: 'code', title: 'home.cards.works.title', text: 'home.cards.works.text' },
  { href: '/collab', icon: 'star', title: 'home.cards.collab.title', text: 'home.cards.collab.text' },
  { href: '/services', icon: 'shield', title: 'home.cards.services.title', text: 'home.cards.services.text' },
  { href: '/delivered', icon: 'check', title: 'home.cards.delivered.title', text: 'home.cards.delivered.text' },
  { href: '/contact', icon: 'chat', title: 'home.cards.contact.title', text: 'home.cards.contact.text' }
];

function cardHtml(card) {
  return `
  <a class="card card--link nav-card" href="${card.href}">
    <span class="card__icon">${icon(card.icon, 22)}</span>
    <h3 class="card__title">${esc(t(card.title))}</h3>
    <p class="card__text">${esc(t(card.text))}</p>
    <span class="card__go">${icon('arrow', 18)}</span>
  </a>`;
}

function statHtml(key, value) {
  return `
  <div class="hero__stat">
    <strong data-stat="${key}">${value}</strong>
    <span>${esc(t(`home.stats.${key}`))}</span>
  </div>`;
}

export async function renderHome({ root }) {
  const cards = [...CARDS];
  if (isDev()) {
    cards.push({ href: '/admin', icon: 'shield', title: 'home.cards.admin.title', text: 'home.cards.admin.text' });
  }
  if (isProgrammer()) {
    cards.push({ href: '/api', icon: 'key', title: 'home.cards.api.title', text: 'home.cards.api.text' });
  }

  root.innerHTML = `
    <section class="hero card">
      <div class="hero__avatar">
        <img src="/hero.jpg" alt="Zenon" width="200" height="200" loading="eager" />
      </div>
      <div class="hero__text">
        <span class="hero__badge">${icon('sparkle', 14)}<span>${esc(t('home.badge'))}</span></span>
        <h1 class="hero__title">Zenon</h1>
        <p class="hero__sub">${esc(t('home.subtitle'))}</p>
        <div class="hero__actions">
          <a class="btn btn--primary" href="/services">${icon('sparkle', 18)}<span>${esc(t('nav.services'))}</span></a>
          <a class="btn btn--ghost" href="/contact">${icon('chat', 18)}<span>${esc(t('nav.contact'))}</span></a>
        </div>
      </div>
      <div class="hero__stats">
        ${statHtml('works', '—')}
        ${statHtml('delivered', '—')}
        ${statHtml('updates', '—')}
      </div>
    </section>

    <section class="section">
      <div class="section__head">
        <h2 class="section__title">${esc(t('home.sections'))}</h2>
      </div>
      <div class="grid grid--cards">
        ${cards.map(cardHtml).join('')}
      </div>
    </section>`;

  loadStats(root);
}

async function loadStats(root) {
  const set = (key, value) => {
    const node = root.querySelector(`[data-stat="${key}"]`);
    if (node) node.textContent = new Intl.NumberFormat('en-GB').format(value);
  };
  const count = async (name) => {
    try {
      const rows = await store.listDocs(name, { limit: 200 });
      return rows.length;
    } catch {
      return null;
    }
  };
  const [works, delivered, posts] = await Promise.all([
    count(store.COL.works),
    count(store.COL.delivered),
    count(store.COL.posts)
  ]);
  if (works != null) set('works', works);
  if (delivered != null) set('delivered', delivered);
  if (posts != null) set('updates', posts);
}
