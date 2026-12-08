/**
 * Zenon — small DOM/UI toolkit: escaping, icons, toasts, modals, avatars,
 * media helpers and formatting shared by every page.
 */
import { t, formatDate, timeAgo, getLang } from './i18n.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key in node && key !== 'list') node[key] = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

const P = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  download: 'M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 19h16',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13',
  edit: 'M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4',
  send: 'M4 12l16-8-6 16-3-6-7-2z',
  link: 'M10 14a4 4 0 005.7 0l2.3-2.3a4 4 0 00-5.7-5.7L11 7.3M14 10a4 4 0 00-5.7 0L6 12.3a4 4 0 005.7 5.7l1.3-1.3',
  image: 'M4 5h16v14H4zM4 15l4.5-4.5L13 15l3-3 4 4',
  video: 'M4 6h11v12H4zM15 10l5-3v10l-5-3',
  clip: 'M8.5 12.5l6-6a3 3 0 014.2 4.2l-8 8a5 5 0 01-7-7l8-8',
  check: 'M5 13l4 4L19 7',
  copy: 'M9 9h10v12H9zM5 15V3h10',
  mic: 'M12 4a3 3 0 00-3 3v5a3 3 0 006 0V7a3 3 0 00-3-3zM5.5 11.5a6.5 6.5 0 0013 0M12 18v3',
  play: 'M8 5l12 7-12 7z',
  pause: 'M8 5h3v14H8zM14 5h3v14h-3z',
  sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18 15l1 2.6 2.6 1-2.6 1L18 22l-1-2.4-2.6-1 2.6-1z',
  key: 'M14 7a4 4 0 11-3.5 5.9L4 19.4V21h3v-2h2v-2h2l1.5-1.5A4 4 0 0114 7z',
  shield: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z',
  chat: 'M5 5h14v10H9l-4 4V5z',
  arrow: 'M9 6l6 6-6 6',
  arrowBack: 'M15 6l-6 6 6 6',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3.5 12h17M12 3c3 3.5 3 14 0 18-3-4-3-14.5 0-18z',
  logout: 'M15 5H6v14h9M13 12h7m0 0l-3-3m3 3l-3 3',
  ban: 'M12 3a9 9 0 100 18 9 9 0 000-18zM6 6l12 12',
  star: 'M12 4l2.4 5.1 5.6.7-4.1 3.9 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.8l5.6-.7z',
  code: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
  filter: 'M4 6h16M7 12h10M10 18h4',
  heart: 'M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z',
  whatsapp: 'M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3zm4.3 12.2c-.2.6-1.2 1.1-1.7 1.1-.5 0-2.2-.5-4-2.2s-2.1-3.3-2.2-3.7c0-.5.4-1.5 1-1.7.2-.1.4 0 .5.1l.8 1.4c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3 0 .5.2.4.6 1 1.1 1.4.5.4 1 .7 1.3.8.2.1.4 0 .5-.1l.5-.5c.1-.2.3-.2.5-.1l1.3.7c.2.1.3.2.3.3z',
  telegram: 'M20.6 4.4L3.9 11c-.8.3-.8 1.4.1 1.6l4 1.2 1.5 4.6c.2.7 1.1.9 1.6.3l2.2-2.4 4.2 3.1c.6.4 1.5.1 1.7-.7l2-13c.2-.8-.6-1.5-1.3-1.2z',
  facebook: 'M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z',
  instagram: 'M7.5 3.5h9A4 4 0 0121 7.5v9a4 4 0 01-4 4h-9a4 4 0 01-4-4v-9a4 4 0 014-4zM12 8.2a3.8 3.8 0 100 7.6 3.8 3.8 0 000-7.6zM17.2 6.9h.01',
  gmail: 'M3 7l9 6 9-6v10H3zM3 7V5h18v2'
};

export function icon(name, size = 20, extra = '') {
  const path = P[name] || P.arrow;
  return `<svg class="ico ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

export function solidIcon(name, size = 20, extra = '') {
  const path = P[name] || P.arrow;
  return `<svg class="ico ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
}

let toastHost = null;
export function toast(message, type = 'info', timeout = 3600) {
  if (!toastHost) {
    toastHost = document.createElement('div');
    toastHost.className = 'toast-host';
    document.body.append(toastHost);
  }
  const node = document.createElement('div');
  node.className = `toast toast--${type}`;
  node.textContent = message;
  toastHost.append(node);
  requestAnimationFrame(() => node.classList.add('is-in'));
  setTimeout(() => {
    node.classList.remove('is-in');
    setTimeout(() => node.remove(), 260);
  }, timeout);
}

/**
 * Modal with an optional form. Resolves with the form element on submit or null
 * when the user closes it.
 */
export function openModal({ title, body = '', submitLabel, cancelLabel, size = 'md', onSubmit, footer = true }) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal modal--${size}" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h3 class="modal__title">${esc(title || '')}</h3>
          <button type="button" class="icon-btn" data-close aria-label="${esc(t('common.close'))}">${icon('close', 18)}</button>
        </div>
        <form class="modal__body" novalidate>
          ${body}
          ${footer ? `<div class="modal__foot">
            <button type="button" class="btn btn--ghost" data-close>${esc(cancelLabel || t('common.cancel'))}</button>
            <button type="submit" class="btn btn--primary">${esc(submitLabel || t('common.save'))}</button>
          </div>` : ''}
        </form>
      </div>`;
    document.body.append(overlay);
    document.body.classList.add('no-scroll');
    const form = overlay.querySelector('form');
    const close = (value) => {
      overlay.remove();
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', onKey);
      resolve(value);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close(null);
    };
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) close(null);
      if (event.target.closest('[data-close]')) close(null);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (typeof onSubmit === 'function') {
        const result = onSubmit(form, close);
        if (result === false) return;
        if (result && typeof result.then === 'function') {
          result.then((ok) => {
            if (ok !== false) close(form);
          }).catch(() => {});
          return;
        }
      }
      close(form);
    });
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    setTimeout(() => {
      const focusable = overlay.querySelector('input, textarea, select');
      focusable?.focus();
    }, 80);
  });
}

export function confirmDialog(title, text, confirmLabel) {
  return openModal({
    title,
    body: `<p class="muted">${esc(text || '')}</p>`,
    submitLabel: confirmLabel || t('common.confirm'),
    onSubmit: () => true
  }).then(Boolean);
}

export function avatarHtml(profile, size = 'md', extraClass = '') {
  const photo = profile?.photoURL;
  const initial = (profile?.name || profile?.username || 'Z').trim().charAt(0).toUpperCase();
  if (photo) {
    return `<span class="avatar avatar--${size} ${extraClass}"><img src="${esc(photo)}" alt="${esc(profile?.name || '')}" loading="lazy" referrerpolicy="no-referrer"></span>`;
  }
  return `<span class="avatar avatar--${size} ${extraClass} avatar--fallback">${esc(initial)}</span>`;
}

export function emptyState(text, iconName = 'sparkle') {
  return `<div class="empty"><span class="empty__icon">${icon(iconName, 22)}</span><p>${esc(text)}</p></div>`;
}

export function loadingBlock(text) {
  return `<div class="loading"><span class="spinner"></span><p>${esc(text || t('common.loading'))}</p></div>`;
}

export function roleBadge(profile) {
  if (!profile) return '';
  if (profile.role === 'dev') return `<span class="tag tag--dev">${esc(t('role.developer'))}</span>`;
  if (profile.role === 'mod') return `<span class="tag tag--mod">${esc(t('role.moderator'))}</span>`;
  if (profile.programmer) return `<span class="tag tag--prog">${esc(t('role.programmer'))}</span>`;
  return '';
}

export function userLink(profile, options = {}) {
  const name = profile?.name || profile?.username || t('nav.guest');
  const href = profile?.username ? `/u/${encodeURIComponent(profile.username)}` : '#';
  return `<a class="user-chip ${options.class || ''}" href="${esc(href)}" data-user="${esc(profile?.uid || '')}">
    ${avatarHtml(profile, options.size || 'xs')}
    <span class="user-chip__text">
      <span class="user-chip__name">${esc(name)}</span>
      ${options.showUsername && profile?.username ? `<span class="user-chip__handle">@${esc(profile.username)}</span>` : ''}
    </span>
    ${options.badge === false ? '' : roleBadge(profile)}
  </a>`;
}

export function formatCount(value) {
  const number = Number(value || 0);
  if (getLang() === 'ar') return new Intl.NumberFormat('ar-EG').format(number);
  return new Intl.NumberFormat('en-GB').format(number);
}

export { formatDate, timeAgo };

/** Compress an image in the browser before upload. */
export function compressImage(file, maxEdge = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0, width, height);
      canvas.toBlob((blob) => {
        if (blob) resolve(new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        else resolve(file);
      }, 'image/jpeg', quality);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image-read-failed'));
    };
    image.src = url;
  });
}

/** Read video duration in seconds. */
export function videoDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const duration = video.duration;
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(duration) ? duration : 0);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    video.src = url;
  });
}

export function downloadFile(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  if (filename) link.download = filename;
  link.rel = 'noopener';
  link.target = '_blank';
  document.body.append(link);
  link.click();
  link.remove();
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** Standard emoji palette for post reactions. */
export const EMOJIS = ['👍', '❤️', '🔥', '😂', '😮', '😢', '👏', '🎉', '💜', '🚀'];

export function emojiPicker(onPick) {
  return openModal({
    title: t('updates.emojiPick'),
    body: `<div class="emoji-grid">${EMOJIS.map((emoji) => `<button type="button" class="emoji-btn" data-emoji="${emoji}">${emoji}</button>`).join('')}</div>
      <label class="field"><span>${esc(t('updates.customEmoji'))}</span>
        <input type="text" name="custom" maxlength="8" placeholder="🙂" autocomplete="off">
      </label>`,
    submitLabel: t('common.confirm'),
    onSubmit: (form, close) => {
      const custom = form.querySelector('[name="custom"]').value.trim();
      const picked = custom || form.dataset.emoji || '';
      if (!picked) {
        toast(t('updates.react.once'), 'error');
        return false;
      }
      onPick(picked);
      close(null);
      return false;
    }
  }).then(() => {
    const overlay = document.querySelector('.modal-overlay:last-of-type');
    if (!overlay) return;
    overlay.querySelectorAll('[data-emoji]').forEach((button) => {
      button.addEventListener('click', () => {
        overlay.querySelector('form').dataset.emoji = button.dataset.emoji;
        overlay.querySelectorAll('[data-emoji]').forEach((node) => node.classList.toggle('is-active', node === button));
      });
    });
  });
}

export function bindEmojiPicker(overlay) {
  overlay.querySelectorAll('[data-emoji]').forEach((button) => {
    button.addEventListener('click', () => {
      overlay.querySelector('form').dataset.emoji = button.dataset.emoji;
      overlay.querySelectorAll('[data-emoji]').forEach((node) => node.classList.toggle('is-active', node === button));
    });
  });
}

export function safeUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (/^\//.test(value)) return value;
  return `https://${value.replace(/^\/+/, '')}`;
}
