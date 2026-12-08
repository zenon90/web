/**
 * Zenon — shared page chrome: top bar, side menu, footer and floating buttons.
 * The top bar keeps the menu button on the inline-start side (right in Arabic)
 * and the profile picture on the inline-end side.
 */
import { t, initLang, getLang, setLang, toggleLang } from './i18n.js';
import { icon, avatarHtml, esc, toast } from './ui.js';
import { authState, onAuthChange, isDev, isProgrammer, signOutUser } from './auth.js';
import { CONFIG, IS_APP } from './config.js';

const NAV_ITEMS = [
  { href: '/', key: 'nav.home', icon: 'home' },
  { href: '/updates', key: 'nav.updates', icon: 'sparkle' },
  { href: '/works', key: 'nav.works', icon: 'code' },
  { href: '/collab', key: 'nav.collab', icon: 'star' },
  { href: '/services', key: 'nav.services', icon: 'shield' },
  { href: '/delivered', key: 'nav.delivered', icon: 'check' },
  { href: '/contact', key: 'nav.contact', icon: 'chat' }
];

const SOCIALS = [
  { key: 'contact.whatsapp', href: CONFIG.links.whatsapp, icon: 'whatsapp' },
  { key: 'contact.telegram', href: CONFIG.links.telegram, icon: 'telegram' },
  { key: 'contact.email', href: `mailto:${CONFIG.links.email}`, icon: 'gmail' },
  { key: 'contact.facebook', href: CONFIG.links.facebook, icon: 'facebook' },
  { key: 'contact.instagram', href: CONFIG.links.instagram, icon: 'instagram' }
];

let shellReady = false;

function navLinks() {
  const items = [...NAV_ITEMS];
  if (isProgrammer()) items.push({ href: '/api', key: 'nav.api', icon: 'key' });
  if (isDev()) items.push({ href: '/admin', key: 'nav.admin', icon: 'shield' });
  return items;
}

function sidebarHtml() {
  const links = navLinks().map((item) => `
    <a class="side-link" href="${item.href}" data-nav="${item.href}">
      ${icon(item.icon, 19)}
      <span>${esc(t(item.key))}</span>
    </a>`).join('');

  const download = IS_APP ? '' : `
    <a class="side-download" href="${esc(CONFIG.apkUrl)}" target="_blank" rel="noopener" data-download>
      ${icon('download', 18)}
      <span>${esc(t('nav.download'))}</span>
    </a>`;

  return `
    <div class="side__head">
      <a class="brand" href="/">
        <span class="brand__mark">Z</span>
        <span class="brand__text"><strong>${esc(CONFIG.brand)}</strong><small>${esc(t('brand.tagline'))}</small></span>
      </a>
      <button type="button" class="icon-btn" data-close-menu aria-label="${esc(t('nav.close'))}">${icon('close', 18)}</button>
    </div>
    <nav class="side__nav" aria-label="${esc(t('nav.menu'))}">
      ${links}
      <a class="side-link" href="/profile" data-nav="/profile">
        ${icon('user', 19)}<span>${esc(t('nav.profile'))}</span>
      </a>
    </nav>
    <div class="side__foot">
      ${download}
      <button type="button" class="side-lang" data-lang-toggle>
        ${icon('globe', 18)}
        <span>${esc(getLang() === 'ar' ? t('nav.english') : t('nav.arabic'))}</span>
      </button>
      <div class="side-auth" data-side-auth>${sideAuthHtml()}</div>
    </div>`;
}

function sideAuthHtml() {
  if (authState.profile) {
    return `<div class="side-user">
      ${avatarHtml(authState.profile, 'sm')}
      <div class="side-user__text">
        <strong>${esc(authState.profile.name || authState.profile.username || '')}</strong>
        <span>@${esc(authState.profile.username || '')}</span>
      </div>
      <button type="button" class="icon-btn" data-logout aria-label="${esc(t('nav.logout'))}">${icon('logout', 18)}</button>
    </div>`;
  }
  return `<a class="btn btn--ghost btn--block" href="/auth">${icon('user', 17)}<span>${esc(t('nav.login'))}</span></a>`;
}

function headerHtml() {
  const avatar = authState.profile
    ? `<a class="topbar__avatar" href="/profile" aria-label="${esc(t('nav.profile'))}">${avatarHtml(authState.profile, 'sm')}</a>`
    : `<a class="topbar__avatar" href="/auth" aria-label="${esc(t('nav.login'))}">${avatarHtml(null, 'sm')}</a>`;
  return `
    <button type="button" class="icon-btn topbar__menu" data-open-menu aria-label="${esc(t('nav.menu'))}" aria-expanded="false">
      ${icon('menu', 22)}
    </button>
    <a class="topbar__brand" href="/">
      <span class="brand__mark brand__mark--sm">Z</span>
      <span class="topbar__name">${esc(CONFIG.brand)}</span>
    </a>
    ${avatar}`;
}

function footerHtml() {
  const socials = SOCIALS.map((item) => `
    <a class="social-btn" href="${esc(item.href)}" target="_blank" rel="noopener" title="${esc(t(item.key))}" aria-label="${esc(t(item.key))}">
      ${icon(item.icon, 20)}
    </a>`).join('');
  return `
    <div class="footer__socials">${socials}</div>
    <p class="footer__rights">${esc(t('footer.rights'))}</p>
    <p class="footer__links">
      <a href="${esc(CONFIG.links.about)}" target="_blank" rel="noopener">${esc(t('footer.about'))}</a>
      <span aria-hidden="true">|</span>
      <a href="${esc(CONFIG.links.policy)}" target="_blank" rel="noopener">${esc(t('footer.policy'))}</a>
    </p>`;
}

export function mountShell() {
  if (shellReady) return;
  shellReady = true;

  const topbar = document.createElement('header');
  topbar.className = 'topbar';
  topbar.id = 'topbar';
  topbar.innerHTML = headerHtml();

  const sidebar = document.createElement('aside');
  sidebar.className = 'side';
  sidebar.id = 'side';
  sidebar.innerHTML = sidebarHtml();

  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.id = 'scrim';

  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.id = 'footer';
  footer.innerHTML = footerHtml();

  document.body.prepend(sidebar, scrim, topbar);
  document.body.append(footer);

  const openMenu = () => {
    sidebar.classList.add('is-open');
    scrim.classList.add('is-open');
    document.body.classList.add('no-scroll');
    topbar.querySelector('[data-open-menu]')?.setAttribute('aria-expanded', 'true');
  };
  const closeMenu = () => {
    sidebar.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    topbar.querySelector('[data-open-menu]')?.setAttribute('aria-expanded', 'false');
  };

  topbar.addEventListener('click', (event) => {
    if (event.target.closest('[data-open-menu]')) openMenu();
  });
  scrim.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  sidebar.addEventListener('click', async (event) => {
    if (event.target.closest('[data-close-menu]')) {
      closeMenu();
      return;
    }
    if (event.target.closest('[data-lang-toggle]')) {
      toggleLang();
      return;
    }
    if (event.target.closest('[data-logout]')) {
      try {
        await signOutUser();
        toast(t('auth.logout.done'), 'success');
        location.href = '/';
      } catch {
        toast(t('common.error'), 'error');
      }
      return;
    }
    if (event.target.closest('a[href^="/"]')) closeMenu();
  });

  onAuthChange(() => {
    refreshShell();
  });
  refreshShell();
}

export function refreshShell() {
  const topbar = document.getElementById('topbar');
  const sidebar = document.getElementById('side');
  const footer = document.getElementById('footer');
  if (topbar) topbar.innerHTML = headerHtml();
  if (sidebar) sidebar.innerHTML = sidebarHtml();
  if (footer) footer.innerHTML = footerHtml();
  markActiveNav();
}

export function markActiveNav() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const href = link.getAttribute('data-nav').replace(/\/+$/, '') || '/';
    const active = href === '/' ? path === '/' : path.startsWith(href);
    link.classList.toggle('is-active', active);
  });
}

export function setPageTitle(title) {
  const base = `${CONFIG.brand} — ${t('brand.tagline')}`;
  document.title = title ? `${title} · ${base}` : base;
}

export function applyFavicon() {
  const href = CONFIG.assets.favicon;
  document.querySelectorAll('link[rel="icon"]').forEach((node) => node.remove());
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = href;
  link.type = 'image/jpeg';
  document.head.append(link);
  const apple = document.createElement('link');
  apple.rel = 'apple-touch-icon';
  apple.href = href;
  document.head.append(apple);
}

export { NAV_ITEMS, SOCIALS };
