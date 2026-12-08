/**
 * Zenon — updates channel.
 * Developers and moderators publish posts with media (image or a video up to five
 * minutes) and up to three link buttons. Signed-in visitors react once per post
 * with any emoji and comment. Every author links to a public profile.
 */
import { t, timeAgo, getLang } from '../i18n.js';
import {
  icon, esc, avatarHtml, toast, openModal, confirmDialog, emptyState, loadingBlock, safeUrl
} from '../ui.js';
import { authState, isDev, isStaff, isSignedIn } from '../auth.js';
import * as store from '../store.js';

const EMOJI_SET = [
  '👍', '❤️', '🔥', '😂', '😮', '😢', '🙏', '🎉', '👏', '💜',
  '😍', '🤝', '💯', '✨', '🚀', '🙌', '😎', '🤩', '😅', '🥰',
  '🤔', '😴', '😡', '💔', '✅', '⭐', '🌟', '⚡', '🧠', '🛠️'
];

const state = {
  posts: [],
  drafts: { media: null, buttons: [] },
  stop: null
};

export async function renderUpdates({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('updates.title'))}</h1>
      <p class="page-head__sub">${esc(t('updates.subtitle'))}</p>
    </header>
    ${isStaff() ? composerHtml() : ''}
    <div class="stack" data-feed>${loadingBlock()}</div>`;

  if (isStaff()) bindComposer(root);

  if (state.stop) state.stop();
  state.stop = store.watchDocs(
    store.COL.posts,
    { orderBy: 'createdAt', orderDir: 'desc', limit: 40 },
    (rows) => {
      state.posts = rows;
      paintFeed(root);
    },
    () => {
      const feed = root.querySelector('[data-feed]');
      if (feed) feed.innerHTML = emptyState(t('auth.notConfigured'));
    }
  );
}

/* -------------------------------------------------------------- composer UI */

function composerHtml() {
  return `
    <section class="card card--pad composer" data-composer>
      <div class="composer__row">
        <span class="composer__avatar">${avatarHtml(authState.profile, 40)}</span>
        <textarea class="textarea" data-text rows="2" maxlength="2000"
                  placeholder="${esc(t('updates.placeholder'))}"></textarea>
      </div>
      <div class="composer__preview" data-preview hidden></div>
      <div class="composer__tools">
        <div class="composer__attach">
          <button type="button" class="icon-btn" data-attach aria-label="${esc(t('updates.attach'))}">
            ${icon('clip', 18)}
          </button>
          <div class="attach-pop" data-attach-pop hidden>
            <button type="button" class="attach-pop__item" data-pick="media">
              ${icon('image', 17)}<span>${esc(t('updates.media'))}</span>
            </button>
            <button type="button" class="attach-pop__item" data-pick="button">
              ${icon('link', 17)}<span>${esc(t('updates.button'))}</span>
            </button>
          </div>
        </div>
        <input type="file" accept="image/*,video/*" data-file hidden />
        <span class="spacer"></span>
        <button type="button" class="btn btn--primary btn--sm" data-publish>
          ${icon('send', 16)}<span>${esc(t('updates.post'))}</span>
        </button>
      </div>
    </section>`;
}

function bindComposer(root) {
  const composer = root.querySelector('[data-composer]');
  if (!composer) return;
  const pop = composer.querySelector('[data-attach-pop]');
  const fileInput = composer.querySelector('[data-file]');
  const preview = composer.querySelector('[data-preview]');

  composer.querySelector('[data-attach]').addEventListener('click', (event) => {
    event.stopPropagation();
    pop.hidden = !pop.hidden;
  });
  document.addEventListener('click', (event) => {
    if (!pop.hidden && !pop.contains(event.target)) pop.hidden = true;
  });

  composer.querySelector('[data-pick="media"]').addEventListener('click', () => {
    pop.hidden = true;
    fileInput.click();
  });

  composer.querySelector('[data-pick="button"]').addEventListener('click', async () => {
    pop.hidden = true;
    if (state.drafts.buttons.length >= 3) {
      toast(t('updates.buttonsLimit'), 'error');
      return;
    }
    const form = await openModal({
      title: t('updates.button'),
      submitLabel: t('common.save'),
      body: `
        <label class="field">
          <span class="field__label">${esc(t('updates.buttonName'))}</span>
          <input class="input" name="label" maxlength="40" required />
        </label>
        <label class="field">
          <span class="field__label">${esc(t('updates.buttonUrl'))}</span>
          <input class="input" name="url" dir="ltr" placeholder="https://" maxlength="300" required />
        </label>`,
      onSubmit: (formEl) => {
        const label = formEl.label.value.trim();
        const url = formEl.url.value.trim();
        if (!label || !safeUrl(url)) {
          toast(t('common.error'), 'error');
          return false;
        }
        state.drafts.buttons.push({ label, url });
        paintPreview(preview);
        return true;
      }
    });
    return form;
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    if (isVideo) {
      try {
        const duration = await videoDuration(file);
        if (duration > 300) {
          toast(t('updates.mediaLimit'), 'error');
          return;
        }
      } catch {
        toast(t('updates.mediaLimit'), 'error');
        return;
      }
    }
    const busy = toast(t('common.loading'), 'info', 20000);
    try {
      const prepared = isVideo ? file : await shrinkImage(file);
      const url = await store.uploadToStorage('updates', prepared, authState.user?.uid || 'guest');
      state.drafts.media = { type: isVideo ? 'video' : 'image', url };
      paintPreview(preview);
    } catch {
      toast(t('common.error'), 'error');
    } finally {
      void busy;
    }
  });

  composer.querySelector('[data-publish]').addEventListener('click', async () => {
    const textNode = composer.querySelector('[data-text]');
    const text = textNode.value.trim();
    if (!text && !state.drafts.media && !state.drafts.buttons.length) {
      toast(t('updates.needText'), 'error');
      return;
    }
    const profile = authState.profile || {};
    try {
      await store.addDocData(store.COL.posts, {
        text,
        media: state.drafts.media,
        buttons: state.drafts.buttons,
        reactions: {},
        commentCount: 0,
        authorUid: authState.user?.uid || '',
        authorName: profile.name || profile.username || 'Zenon',
        authorUsername: profile.username || '',
        authorPhoto: profile.photo || '',
        authorTag: profile.tag || '',
        authorRole: profile.role || 'user'
      });
      textNode.value = '';
      state.drafts = { media: null, buttons: [] };
      paintPreview(preview);
      toast(t('updates.posted'), 'success');
    } catch {
      toast(t('auth.notConfigured'), 'error');
    }
  });
}

async function shrinkImage(file) {
  try {
    const { compressImage } = await import('../ui.js');
    if (typeof compressImage === 'function') {
      const blob = await compressImage(file, 1600, 0.86);
      if (blob) return blob;
    }
  } catch {
    /* fall back to the original file */
  }
  return file;
}

function paintPreview(preview) {
  if (!preview) return;
  const { media, buttons } = state.drafts;
  if (!media && !buttons.length) {
    preview.hidden = true;
    preview.innerHTML = '';
    return;
  }
  preview.hidden = false;
  preview.innerHTML = `
    ${media ? `
      <div class="chip">
        ${icon(media.type === 'video' ? 'video' : 'image', 15)}
        <span>${esc(media.type === 'video' ? 'video' : 'image')}</span>
        <button type="button" class="icon-btn icon-btn--sm" data-drop-media aria-label="${esc(t('updates.remove'))}">${icon('close', 13)}</button>
      </div>` : ''}
    ${buttons.map((button, index) => `
      <div class="chip">
        ${icon('link', 15)}
        <span>${esc(button.label)}</span>
        <button type="button" class="icon-btn icon-btn--sm" data-drop-button="${index}" aria-label="${esc(t('updates.remove'))}">${icon('close', 13)}</button>
      </div>`).join('')}`;

  preview.querySelector('[data-drop-media]')?.addEventListener('click', () => {
    state.drafts.media = null;
    paintPreview(preview);
  });
  preview.querySelectorAll('[data-drop-button]').forEach((node) => {
    node.addEventListener('click', () => {
      state.drafts.buttons.splice(Number(node.dataset.dropButton), 1);
      paintPreview(preview);
    });
  });
}

/* ------------------------------------------------------------------- feed */

function paintFeed(root) {
  const feed = root.querySelector('[data-feed]');
  if (!feed) return;
  if (!state.posts.length) {
    feed.innerHTML = emptyState(t('updates.empty'));
    return;
  }
  feed.innerHTML = state.posts.map((post) => postCard(post)).join('');
  state.posts.forEach((post) => bindPost(feed, post));
}

function tagFor(post) {
  if (post.authorTag) return post.authorTag;
  if (post.authorRole === 'developer') return t('profile.badge.dev');
  if (post.authorRole === 'moderator') return t('profile.badge.mod');
  return '';
}

function postCard(post) {
  const reactions = post.reactions || {};
  const counts = new Map();
  Object.values(reactions).forEach((emoji) => {
    counts.set(emoji, (counts.get(emoji) || 0) + 1);
  });
  const mine = authState.user ? reactions[authState.user.uid] : null;
  const tag = tagFor(post);
  const media = post.media;
  const buttons = Array.isArray(post.buttons) ? post.buttons : [];
  const canDelete = isDev() || (isSignedIn() && post.authorUid === authState.user?.uid && isStaff());

  return `
    <article class="card card--pad post" data-post="${esc(post.id)}">
      <header class="post__head">
        <a class="post__author" href="/u/${esc(post.authorUsername || '')}">
          ${avatarHtml({ name: post.authorName, photo: post.authorPhoto, username: post.authorUsername }, 44)}
          <span class="post__meta">
            <span class="post__name">
              ${esc(post.authorName || post.authorUsername || 'Zenon')}
              ${tag ? `<span class="tag">${esc(tag)}</span>` : ''}
            </span>
            <span class="post__time">${esc(timeAgo(post.createdAt))}</span>
          </span>
        </a>
        ${canDelete ? `<button type="button" class="icon-btn icon-btn--danger" data-del aria-label="${esc(t('updates.delete'))}">${icon('trash', 16)}</button>` : ''}
      </header>

      ${post.text ? `<p class="post__text">${esc(post.text).replace(/\n/g, '<br />')}</p>` : ''}

      ${media?.url ? (media.type === 'video'
        ? `<video class="post__media" src="${esc(media.url)}" controls preload="metadata" playsinline></video>`
        : `<img class="post__media" src="${esc(media.url)}" alt="" loading="lazy" />`) : ''}

      ${buttons.length ? `<div class="post__buttons">
        ${buttons.map((button) => `<a class="btn btn--ghost btn--sm" href="${esc(safeUrl(button.url) || '#')}" target="_blank" rel="noopener">${icon('link', 15)}<span>${esc(button.label)}</span></a>`).join('')}
      </div>` : ''}

      <div class="post__reactions">
        ${[...counts.entries()].map(([emoji, count]) => `
          <button type="button" class="reaction-pill${mine === emoji ? ' is-mine' : ''}" data-who="${esc(emoji)}">
            <span>${esc(emoji)}</span><span>${count}</span>
          </button>`).join('')}
        <div class="reaction-add">
          <button type="button" class="icon-btn" data-react aria-label="${esc(t('updates.reactions'))}">${icon('heart', 17)}</button>
          <div class="emoji-pop" data-emoji-pop hidden>
            <div class="emoji-grid">
              ${EMOJI_SET.map((emoji) => `<button type="button" class="emoji-grid__item" data-emoji="${esc(emoji)}">${esc(emoji)}</button>`).join('')}
            </div>
            <input class="input input--emoji" data-emoji-input maxlength="8" placeholder="⌨" />
          </div>
        </div>
      </div>

      <div class="post__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-comments>
          ${icon('chat', 15)}<span>${esc(t('updates.comments'))}</span>
          <span class="chip chip--count" data-comment-count>${post.commentCount || 0}</span>
        </button>
      </div>

      <div class="comments" data-comments-box hidden></div>
    </article>`;
}

function bindPost(feed, post) {
  const card = feed.querySelector(`[data-post="${CSS.escape(post.id)}"]`);
  if (!card) return;

  card.querySelector('[data-del]')?.addEventListener('click', async () => {
    const ok = await confirmDialog(t('updates.delete'), t('updates.deleteConfirm'));
    if (!ok) return;
    try {
      await store.deleteAllComments(post.id).catch(() => {});
      await store.deleteDocData(store.COL.posts, post.id);
    } catch {
      toast(t('common.error'), 'error');
    }
  });

  const pop = card.querySelector('[data-emoji-pop]');
  card.querySelector('[data-react]')?.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!isSignedIn()) {
      toast(t('updates.loginToInteract'), 'error');
      return;
    }
    pop.hidden = !pop.hidden;
  });
  document.addEventListener('click', (event) => {
    if (pop && !pop.hidden && !pop.contains(event.target) && !event.target.closest('[data-react]')) {
      pop.hidden = true;
    }
  });

  const applyReaction = async (emoji) => {
    if (!isSignedIn()) {
      toast(t('updates.loginToInteract'), 'error');
      return;
    }
    if (!emoji) return;
    try {
      const current = post.reactions?.[authState.user.uid];
      if (current === emoji) {
        await store.clearReaction(post.id, authState.user.uid);
      } else {
        await store.setReaction(post.id, authState.user.uid, emoji);
      }
      if (pop) pop.hidden = true;
    } catch {
      toast(t('common.error'), 'error');
    }
  };

  card.querySelectorAll('[data-emoji]').forEach((button) => {
    button.addEventListener('click', () => applyReaction(button.dataset.emoji));
  });

  const input = card.querySelector('[data-emoji-input]');
  input?.addEventListener('input', () => {
    const value = input.value.trim();
    if (value && /\p{Extended_Pictographic}/u.test(value)) {
      applyReaction(value);
      input.value = '';
    }
  });

  card.querySelectorAll('[data-who]').forEach((pill) => {
    pill.addEventListener('click', () => showReactors(post, pill.dataset.who));
  });

  const box = card.querySelector('[data-comments-box]');
  let loaded = false;
  card.querySelector('[data-comments]')?.addEventListener('click', async () => {
    box.hidden = !box.hidden;
    if (box.hidden || loaded) return;
    loaded = true;
    await paintComments(box, post);
  });
}

async function showReactors(post, emoji) {
  const reactions = post.reactions || {};
  const uids = Object.entries(reactions).filter(([, value]) => value === emoji).map(([uid]) => uid);
  if (!uids.length) return;
  const rows = await Promise.all(uids.slice(0, 30).map(async (uid) => {
    try {
      const user = await store.getUserDoc(uid);
      return user || { uid, name: uid.slice(0, 6) };
    } catch {
      return { uid, name: uid.slice(0, 6) };
    }
  }));
  openModal({
    title: `${t('updates.reactedBy')} ${emoji}`,
    footer: false,
    body: `<div class="stack">${rows.map((user) => `
      <a class="row row--link" href="/u/${esc(user.username || '')}">
        ${avatarHtml(user, 36)}
        <span class="stack">
          <strong>${esc(user.name || user.username || '')}</strong>
          <span class="muted small" dir="ltr">@${esc(user.username || '')}</span>
        </span>
      </a>`).join('')}</div>`
  });
}

async function paintComments(box, post) {
  box.innerHTML = loadingBlock();
  let comments = [];
  try {
    comments = await store.listComments(post.id);
  } catch {
    box.innerHTML = emptyState(t('auth.notConfigured'));
    return;
  }
  const form = isSignedIn() ? `
    <div class="comment__form">
      ${avatarHtml(authState.profile, 32)}
      <input class="input" data-comment-input maxlength="500" placeholder="${esc(t('updates.commentPlaceholder'))}" />
      <button type="button" class="icon-btn" data-comment-send aria-label="${esc(t('common.save'))}">${icon('send', 16)}</button>
    </div>` : `<p class="muted small">${esc(t('updates.loginToInteract'))}</p>`;

  box.innerHTML = `
    <div class="comments__list">
      ${comments.length ? comments.map((comment) => commentHtml(comment, post)).join('') : `<p class="muted small">${esc(t('updates.noComments'))}</p>`}
    </div>
    ${form}`;

  const send = async () => {
    const input = box.querySelector('[data-comment-input]');
    const text = input?.value.trim();
    if (!text) return;
    const profile = authState.profile || {};
    try {
      await store.addComment(post.id, {
        text,
        authorUid: authState.user.uid,
        authorName: profile.name || profile.username || '',
        authorUsername: profile.username || '',
        authorPhoto: profile.photo || '',
        authorRole: profile.role || 'user'
      });
      await store.updateDocData(store.COL.posts, post.id, { commentCount: (post.commentCount || 0) + 1 }).catch(() => {});
      input.value = '';
      await paintComments(box, post);
    } catch {
      toast(t('common.error'), 'error');
    }
  };

  box.querySelector('[data-comment-send]')?.addEventListener('click', send);
  box.querySelector('[data-comment-input]')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      send();
    }
  });

  box.querySelectorAll('[data-comment-del]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await store.deleteComment(post.id, button.dataset.commentDel);
        await paintComments(box, post);
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });
}

function commentHtml(comment, post) {
  const canDelete = isDev() || comment.authorUid === authState.user?.uid;
  return `
    <div class="comment">
      <a href="/u/${esc(comment.authorUsername || '')}">${avatarHtml(comment, 34)}</a>
      <div class="comment__body">
        <div class="comment__head">
          <a href="/u/${esc(comment.authorUsername || '')}"><strong>${esc(comment.authorName || comment.authorUsername || '')}</strong></a>
          <span class="muted small">${esc(timeAgo(comment.createdAt))}</span>
          ${canDelete ? `<button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-comment-del="${esc(comment.id)}" aria-label="${esc(t('admin.delete'))}">${icon('trash', 13)}</button>` : ''}
        </div>
        <p class="comment__text">${esc(comment.text)}</p>
      </div>
    </div>`;
}
