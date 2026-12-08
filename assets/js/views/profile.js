/**
 * Zenon — public user profile. Anyone can open it from comments and reactions.
 * The owner edits their own name, username, bio and photo; the developer also
 * edits their channel tag and sees the four management buttons.
 */
import { t, formatDate, localizedField } from '../i18n.js';
import { icon, esc, avatarHtml, openModal, toast, confirmDialog, roleBadge, emptyState } from '../ui.js';
import {
  authState, isDev, isProgrammer, validateName, validateUsername, validateBio, signOutUser
} from '../auth.js';
import { COL, listDocs, updateDocDoc, updateUserDoc, getUserDoc, getUsernameDoc, claimUsername, compressImage, uploadToStorage, setRole } from '../store.js';

export async function renderProfile({ root }) {
  const username = decodeURIComponent(location.pathname.split('/').filter(Boolean)[1] || '');
  const viewer = authState.profile;
  if (!username) {
    root.innerHTML = emptyState(t('profile.notFound'));
    return;
  }
  const own = viewer && viewer.usernameLower === username.toLowerCase();
  let profile = null;
  try {
    const record = await getUsernameDoc(username);
    if (record?.uid) profile = await getUserDoc(record.uid);
  } catch {
    profile = null;
  }
  if (!profile && own) profile = viewer;
  if (!profile) {
    root.innerHTML = emptyState(t('profile.notFound'));
    return;
  }
  if (profile.banned && !isDev()) {
    root.innerHTML = emptyState(t('profile.banned'));
    return;
  }

  root.innerHTML = profileCard(profile, { own: own || isDev(), viewer });
  bind(root, profile);
}

function profileCard(profile, { own, viewer }) {
  const name = profile.name || profile.username || '';
  const badges = [
    profile.role === 'dev' ? `<span class="chip chip--dev">${esc(t('profile.badge.dev'))}</span>` : '',
    profile.role === 'mod' ? `<span class="chip chip--mod">${esc(t('profile.badge.mod'))}</span>` : '',
    profile.programmer ? `<span class="chip chip--coder">${esc(t('profile.badge.coder'))}</span>` : '',
    profile.banned ? `<span class="chip chip--banned">${esc(t('profile.badge.banned'))}</span>` : ''
  ].filter(Boolean).join('');

  const canRequestBadge = viewer && authState.user?.uid === profile.uid && !profile.programmer && profile.programmerRequest !== 'pending';

  return `
    <section class="card card--pad-lg profile-card">
      <div class="profile-card__head">
        <button type="button" class="avatar-btn avatar-btn--lg" ${own ? 'data-photo' : 'disabled'}>
          ${avatarHtml(profile, 96)}
          ${own ? `<span class="avatar-btn__hint">${icon('image', 16)}</span>` : ''}
        </button>
        <div class="profile-card__id">
          <h1 class="page-head__title">${esc(name)}</h1>
          <p class="muted" dir="ltr">@${esc(profile.username || '')}</p>
          <div class="chip-row">${badges}</div>
        </div>
      </div>
      ${profile.bio ? `<p class="profile-card__bio">${esc(profile.bio)}</p>` : ''}
      ${profile.tag ? `<p class="muted small">${esc(t('profile.tag'))}: <span class="tag-pill">${esc(profile.tag)}</span></p>` : ''}
      <p class="muted small">${esc(t('profile.joined'))}: ${esc(formatDate(profile.createdAt || new Date()))}</p>

      <div class="btn-row">
        ${own ? `<button type="button" class="btn btn--primary btn--sm" data-edit>${icon('edit', 15)}<span>${esc(t('profile.edit'))}</span></button>` : ''}
        ${canRequestBadge ? `<button type="button" class="btn btn--ghost btn--sm" data-badge>${icon('code', 15)}<span>${esc(t('profile.badge.request'))}</span></button>` : ''}
        ${profile.programmerRequest === 'pending' && own ? `<span class="chip">${esc(t('profile.badge.pending'))}</span>` : ''}
      </div>

      ${isDev() && !own ? `
        <div class="admin-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-manage="ban">
            ${icon('ban', 15)}<span>${esc(profile.banned ? t('admin.unban') : t('admin.ban'))}</span>
          </button>
          <button type="button" class="btn btn--ghost btn--sm" data-manage="role">
            ${icon('shield', 15)}<span>${esc(profile.role === 'mod' ? t('admin.demote') : t('admin.promote'))}</span>
          </button>
          <button type="button" class="btn btn--danger btn--sm" data-manage="delete">
            ${icon('trash', 15)}<span>${esc(t('admin.delete'))}</span>
          </button>
          <button type="button" class="btn btn--ghost btn--sm" data-manage="message">
            ${icon('chat', 15)}<span>${esc(t('admin.message'))}</span>
          </button>
        </div>` : ''}
    </section>

    <section class="card card--pad" data-inbox hidden>
      <h2 class="card__title">${esc(t('profile.inbox'))}</h2>
      <div class="stack" data-inbox-list></div>
    </section>`;
}

function bind(root, profile) {
  root.querySelector('[data-edit]')?.addEventListener('click', () => openEdit(root, profile));
  root.querySelector('[data-photo]')?.addEventListener('click', () => pickPhoto(profile));
  root.querySelector('[data-badge]')?.addEventListener('click', async () => {
    try {
      await updateUserDoc(profile.uid, { programmerRequest: 'pending' });
      toast(t('profile.badge.pending'), 'success');
      location.reload();
    } catch {
      toast(t('common.error'), 'error');
    }
  });

  root.querySelectorAll('[data-manage]').forEach((button) => {
    button.addEventListener('click', () => manage(button.dataset.manage, profile, root));
  });
}

function pickPhoto(profile) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const blob = await compressImage(file, 640);
      const url = await uploadToStorage('avatars', blob, profile.uid);
      await updateUserDoc(profile.uid, { photoURL: url });
      if (authState.profile) authState.profile.photoURL = url;
      toast(t('profile.saved'), 'success');
      location.reload();
    } catch {
      toast(t('common.error'), 'error');
    }
  });
  input.click();
}

function openEdit(root, profile) {
  openModal({
    title: t('profile.edit'),
    submitLabel: t('common.save'),
    body: `
      <label class="field">
        <span class="field__label">${esc(t('auth.name'))}</span>
        <input class="input" name="name" maxlength="35" value="${esc(profile.name || '')}" />
        <span class="field__hint">${esc(t('auth.nameHint'))}</span>
      </label>
      <label class="field">
        <span class="field__label">${esc(t('auth.username'))}</span>
        <input class="input" name="username" dir="ltr" maxlength="15" value="${esc(profile.username || '')}" />
        <span class="field__hint">${esc(t('auth.usernameHint'))}</span>
      </label>
      <label class="field">
        <span class="field__label">${esc(t('profile.bio'))}</span>
        <textarea class="textarea" name="bio" rows="3" maxlength="75">${esc(profile.bio || '')}</textarea>
      </label>
      ${profile.role === 'dev' ? `
        <label class="field">
          <span class="field__label">${esc(t('profile.tag'))}</span>
          <input class="input" name="tag" maxlength="24" value="${esc(profile.tag || '')}" />
          <span class="field__hint">${esc(t('profile.tagHint'))}</span>
        </label>` : ''}`,
    onSubmit: async (formEl) => {
      const name = formEl.name.value.trim();
      const username = formEl.username.value.trim();
      const bio = formEl.bio.value.trim();
      const nameError = validateName(name);
      if (nameError) {
        toast(t(nameError), 'error');
        return false;
      }
      const usernameError = validateUsername(username);
      if (usernameError) {
        toast(t(usernameError), 'error');
        return false;
      }
      const bioError = validateBio(bio);
      if (bioError) {
        toast(t(bioError), 'error');
        return false;
      }
      try {
        if (username.toLowerCase() !== profile.usernameLower) {
          const taken = await getUsernameDoc(username);
          if (taken && taken.uid !== profile.uid) {
            toast(t('auth.error.usernameTaken'), 'error');
            return false;
          }
          await claimUsername(profile.uid, username, profile.email || '');
        }
        const patch = { name, username, usernameLower: username.toLowerCase(), bio };
        if (formEl.tag) patch.tag = formEl.tag.value.trim();
        await updateUserDoc(profile.uid, patch);
        Object.assign(authState.profile || {}, patch);
        toast(t('profile.saved'), 'success');
        location.href = `/u/${encodeURIComponent(username)}`;
        return true;
      } catch {
        toast(t('common.error'), 'error');
        return false;
      }
    }
  });
}

async function manage(action, profile, root) {
  if (action === 'ban') {
    const next = !profile.banned;
    if (!(await confirmDialog(t('admin.ban'), t('updates.deleteConfirm')))) return;
    try {
      await updateUserDoc(profile.uid, { banned: next });
      toast(t('profile.saved'), 'success');
      location.reload();
    } catch {
      toast(t('common.error'), 'error');
    }
    return;
  }
  if (action === 'role') {
    const nextRole = profile.role === 'mod' ? 'user' : 'mod';
    try {
      await updateUserDoc(profile.uid, { role: nextRole });
      toast(t('profile.saved'), 'success');
      location.reload();
    } catch {
      toast(t('common.error'), 'error');
    }
    return;
  }
  if (action === 'delete') {
    if (!(await confirmDialog(t('admin.delete'), t('updates.deleteConfirm')))) return;
    try {
      await updateUserDoc(profile.uid, { deleted: true, banned: true, username: `deleted_${profile.uid.slice(0, 6)}` });
      toast(t('profile.saved'), 'success');
      location.href = '/';
    } catch {
      toast(t('common.error'), 'error');
    }
    return;
  }
  if (action === 'message') {
    openModal({
      title: t('admin.message'),
      submitLabel: t('common.send'),
      body: `<label class="field">
               <span class="field__label">${esc(t('common.message'))}</span>
               <textarea class="textarea" name="text" rows="4" maxlength="1000" required></textarea>
             </label>`,
      onSubmit: async (formEl) => {
        const text = formEl.text.value.trim();
        if (!text) return false;
        try {
          await updateUserDoc(profile.uid, {
            inbox: [...(profile.inbox || []).slice(-49), {
              text,
              from: authState.profile?.username || 'zenon90',
              at: new Date().toISOString()
            }]
          });
          toast(t('profile.saved'), 'success');
          return true;
        } catch {
          toast(t('common.error'), 'error');
          return false;
        }
      }
    });
  }
}
