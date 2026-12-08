/**
 * Zenon — collaboration works. Each card can list up to ten collaborators, every
 * one of them rendered as a button that opens their link.
 */
import { t, localizedField } from '../i18n.js';
import { icon, esc, openModal, confirmDialog, toast, emptyState, loadingBlock, safeUrl } from '../ui.js';
import { authState, isDev } from '../auth.js';
import { COL, listDocs, addDocData, deleteDocData, uploadToStorage } from '../store.js';

const MAX_PARTNERS = 10;

export async function renderCollab({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('collab.title'))}</h1>
      <p class="page-head__sub">${esc(t('collab.subtitle'))}</p>
    </header>
    <div class="grid grid--cards" data-list>${loadingBlock()}</div>`;
  load(root);
}

async function load(root) {
  const list = root.querySelector('[data-list]');
  if (!list) return;
  list.innerHTML = loadingBlock();
  let rows = [];
  try {
    rows = await listDocs(COL.collabs, { orderBy: 'createdAt', orderDir: 'desc', limit: 60 });
  } catch {
    list.innerHTML = emptyState(t('auth.notConfigured'));
    return;
  }

  const cards = rows.map((row) => collabCard(row)).join('');
  const add = isDev() ? `
    <button type="button" class="card card--pad add-card" data-add>
      <span class="card__icon">${icon('plus', 22)}</span>
      <span class="card__title">${esc(t('collab.add'))}</span>
    </button>` : '';
  list.innerHTML = cards ? cards + add : add || emptyState(t('collab.empty'));

  list.querySelectorAll('[data-del]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!(await confirmDialog(t('admin.delete'), t('updates.deleteConfirm')))) return;
      try {
        await deleteDocData(COL.collabs, button.dataset.del);
        load(root);
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });
  list.querySelector('[data-add]')?.addEventListener('click', () => openCollabForm(root));
}

function collabCard(row) {
  const title = localizedField(row, 'name');
  const description = localizedField(row, 'description');
  const link = safeUrl(row.link);
  const apk = safeUrl(row.apkUrl);
  const partners = Array.isArray(row.partners) ? row.partners.filter((partner) => safeUrl(partner.url)) : [];
  return `
    <article class="card card--pad media-card">
      ${row.image ? `<div class="media-card__img"><img src="${esc(row.image)}" alt="${esc(title)}" loading="lazy" /></div>` : ''}
      <div class="media-card__body">
        <h2 class="card__title">${esc(title)}</h2>
        <p class="card__text">${esc(description)}</p>
        ${partners.length ? `
          <div class="collab-btns">
            <span class="muted small">${esc(t('collab.partners'))}</span>
            <div class="btn-row">
              ${partners.map((partner) => `
                <a class="btn btn--ghost btn--sm" href="${esc(safeUrl(partner.url))}" target="_blank" rel="noopener">
                  ${icon('user', 14)}<span>${esc(partner.name || partner.url)}</span>
                </a>`).join('')}
            </div>
          </div>` : ''}
      </div>
      <div class="media-card__foot">
        ${link ? `<a class="btn btn--ghost btn--sm" href="${esc(link)}" target="_blank" rel="noopener">${icon('link', 15)}<span>${esc(t('delivered.visit'))}</span></a>` : ''}
        ${apk ? `<a class="btn btn--primary btn--sm" href="${esc(apk)}" target="_blank" rel="noopener" download>${icon('download', 15)}<span>APK</span></a>` : ''}
        ${isDev() ? `<button type="button" class="icon-btn icon-btn--danger" data-del="${esc(row.id)}" aria-label="${esc(t('admin.delete'))}">${icon('trash', 16)}</button>` : ''}
      </div>
    </article>`;
}

function partnerRow(index) {
  return `
    <div class="form-grid" data-partner-row>
      <label class="field">
        <span class="field__label">${esc(t('collab.partnerName'))}</span>
        <input class="input" name="partnerName" maxlength="60" />
      </label>
      <label class="field">
        <span class="field__label">${esc(t('collab.partnerUrl'))}</span>
        <input class="input" name="partnerUrl" dir="ltr" placeholder="https://" maxlength="300" />
      </label>
    </div>`;
}

function openCollabForm(root) {
  return openModal({
    title: t('collab.form.title'),
    submitLabel: t('common.save'),
    size: 'lg',
    body: `
      <label class="field">
        <span class="field__label">${esc(t('works.form.name'))}</span>
        <input class="input" name="name" maxlength="80" required />
      </label>
      <label class="field">
        <span class="field__label">${esc(t('works.form.description'))}</span>
        <textarea class="textarea" name="description" rows="3" maxlength="600"></textarea>
      </label>
      <label class="field">
        <span class="field__label">${esc(t('works.form.image'))}</span>
        <input class="input" type="file" name="image" accept="image/*" />
      </label>
      <div class="form-grid">
        <label class="field">
          <span class="field__label">${esc(t('works.form.link'))}</span>
          <input class="input" name="link" dir="ltr" placeholder="https://" maxlength="300" />
        </label>
        <label class="field">
          <span class="field__label">${esc(t('works.form.apk'))}</span>
          <input class="input" type="file" name="apk" accept=".apk,application/vnd.android.package-archive" />
        </label>
      </div>
      <div class="section" data-partners>
        <div class="spread">
          <span class="field__label">${esc(t('collab.partners'))}</span>
          <span class="muted small">${esc(t('collab.partnersLimit'))}</span>
        </div>
        <div class="stack" data-partner-list>${partnerRow(0)}</div>
        <button type="button" class="btn btn--ghost btn--sm" data-add-partner>
          ${icon('plus', 15)}<span>${esc(t('collab.addPartner'))}</span>
        </button>
      </div>`,
    onSubmit: async (formEl) => {
      const name = formEl.name.value.trim();
      if (!name) {
        toast(t('common.required'), 'error');
        return false;
      }
      const partners = [];
      formEl.querySelectorAll('[data-partner-row]').forEach((row) => {
        const partnerName = row.querySelector('[name="partnerName"]').value.trim();
        const partnerUrl = row.querySelector('[name="partnerUrl"]').value.trim();
        if (partnerName && safeUrl(partnerUrl)) partners.push({ name: partnerName, url: partnerUrl });
      });
      const uid = authState.user?.uid || 'developer';
      try {
        let image = '';
        const imageFile = formEl.image?.files?.[0];
        if (imageFile) image = await uploadToStorage('collabs', imageFile, uid);
        let apkUrl = '';
        const apkFile = formEl.apk?.files?.[0];
        if (apkFile) apkUrl = await uploadToStorage('collabs-apk', apkFile, uid);

        await addDocData(COL.collabs, {
          name,
          description: formEl.description.value.trim(),
          image,
          link: formEl.link.value.trim(),
          apkUrl,
          partners: partners.slice(0, MAX_PARTNERS),
          createdAt: new Date().toISOString()
        });
        toast(t('profile.saved'), 'success');
        load(root);
        return true;
      } catch {
        toast(t('common.error'), 'error');
        return false;
      }
    }
  });
}

export function bindPartnerAdder(modalForm) {
  const list = modalForm?.querySelector('[data-partner-list]');
  const addButton = modalForm?.querySelector('[data-add-partner]');
  if (!list || !addButton) return;
  addButton.addEventListener('click', () => {
    const count = list.querySelectorAll('[data-partner-row]').length;
    if (count >= MAX_PARTNERS) {
      toast(t('collab.partnersLimit'), 'error');
      return;
    }
    list.insertAdjacentHTML('beforeend', partnerRow(count));
  });
}
