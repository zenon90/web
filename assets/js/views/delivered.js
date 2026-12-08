/**
 * Zenon — delivered services: three categories with cards, plus the developer's
 * add card in every category.
 */
import { t, localizedField } from '../i18n.js';
import { icon, esc, openModal, confirmDialog, toast, emptyState, loadingBlock, safeUrl } from '../ui.js';
import { authState, isDev } from '../auth.js';
import {
  DELIVERED_CATEGORIES, COL, listDocs, addDocData, deleteDocData, uploadToStorage
} from '../store.js';

let activeCategory = 'apps';

export async function renderDelivered({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('delivered.title'))}</h1>
      <p class="page-head__sub">${esc(t('delivered.subtitle'))}</p>
    </header>
    <div class="tabs" role="tablist">
      ${DELIVERED_CATEGORIES.map((category) => `
        <button type="button" class="tab${category.id === activeCategory ? ' is-active' : ''}"
                role="tab" data-category="${esc(category.id)}">
          ${icon(category.icon, 16)}<span>${esc(t(category.labelKey))}</span>
        </button>`).join('')}
    </div>
    <div class="grid grid--cards" data-list>${loadingBlock()}</div>`;

  root.querySelectorAll('[data-category]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.category;
      root.querySelectorAll('[data-category]').forEach((node) => {
        node.classList.toggle('is-active', node.dataset.category === activeCategory);
      });
      loadCategory(root);
    });
  });

  loadCategory(root);
}

async function loadCategory(root) {
  const list = root.querySelector('[data-list]');
  if (!list) return;
  list.innerHTML = loadingBlock();
  let rows = [];
  try {
    rows = await listDocs(COL.delivered, {
      where: [['category', '==', activeCategory]],
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 60
    });
  } catch {
    list.innerHTML = emptyState(t('delivered.empty'));
    return;
  }

  const cards = rows.map((row) => deliveredCard(row)).join('');
  const addCard = isDev() ? addCardHtml() : '';
  list.innerHTML = cards + addCard || emptyState(t('delivered.empty'));
  if (!cards && !addCard) list.innerHTML = emptyState(t('delivered.empty'));

  list.querySelectorAll('[data-del]').forEach((button) => {
    button.addEventListener('click', async () => {
      const ok = await confirmDialog(t('admin.delete'), t('updates.deleteConfirm'));
      if (!ok) return;
      try {
        await deleteDocData(COL.delivered, button.dataset.del);
        toast(t('common.saved', {}) || t('profile.saved'), 'success');
        loadCategory(root);
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });

  list.querySelector('[data-add]')?.addEventListener('click', () => openDeliveredForm(root));
}

function deliveredCard(row) {
  const title = localizedField(row, 'name');
  const description = localizedField(row, 'description');
  const link = safeUrl(row.link);
  const apk = safeUrl(row.apkUrl);
  return `
    <article class="card card--pad media-card">
      ${row.image ? `<div class="media-card__img"><img src="${esc(row.image)}" alt="${esc(title)}" loading="lazy" /></div>` : ''}
      <div class="media-card__body">
        <h2 class="card__title">${esc(title)}</h2>
        <p class="card__text">${esc(description)}</p>
        ${row.client?.name ? `<p class="small muted">${esc(t('delivered.client'))}: <a href="${esc(safeUrl(row.client.url) || '#')}" target="_blank" rel="noopener">${esc(row.client.name)}</a></p>` : ''}
      </div>
      <div class="media-card__foot">
        ${link ? `<a class="btn btn--ghost btn--sm" href="${esc(link)}" target="_blank" rel="noopener">${icon('link', 15)}<span>${esc(t('delivered.visit'))}</span></a>` : ''}
        ${apk ? `<a class="btn btn--primary btn--sm" href="${esc(apk)}" target="_blank" rel="noopener" download>${icon('download', 15)}<span>APK</span></a>` : ''}
        ${isDev() ? `<button type="button" class="icon-btn icon-btn--danger" data-del="${esc(row.id)}" aria-label="${esc(t('admin.delete'))}">${icon('trash', 16)}</button>` : ''}
      </div>
    </article>`;
}

function addCardHtml() {
  return `
    <button type="button" class="card card--pad add-card" data-add>
      <span class="card__icon">${icon('plus', 22)}</span>
      <span class="card__title">${esc(t('delivered.add'))}</span>
    </button>`;
}

function openDeliveredForm(root) {
  const isApp = activeCategory === 'apps';
  return openModal({
    title: t('delivered.form.title'),
    submitLabel: t('common.save'),
    size: 'lg',
    body: `
      <label class="field">
        <span class="field__label">${esc(t('delivered.form.name'))}</span>
        <input class="input" name="name" maxlength="80" required />
      </label>
      <label class="field">
        <span class="field__label">${esc(t('delivered.form.description'))}</span>
        <textarea class="textarea" name="description" rows="3" maxlength="600"></textarea>
      </label>
      <label class="field">
        <span class="field__label">${esc(t('delivered.form.image'))}</span>
        <input class="input" type="file" name="image" accept="image/*" />
      </label>
      <label class="field">
        <span class="field__label">${esc(t('delivered.form.link'))}</span>
        <input class="input" name="link" dir="ltr" placeholder="https://" maxlength="300" />
      </label>
      ${isApp ? `<label class="field">
        <span class="field__label">${esc(t('delivered.form.apk'))}</span>
        <input class="input" type="file" name="apk" accept=".apk,application/vnd.android.package-archive" />
      </label>` : ''}
      <div class="form-grid">
        <label class="field">
          <span class="field__label">${esc(t('delivered.form.clientName'))}</span>
          <input class="input" name="clientName" maxlength="60" />
        </label>
        <label class="field">
          <span class="field__label">${esc(t('delivered.form.clientUrl'))}</span>
          <input class="input" name="clientUrl" dir="ltr" placeholder="https://" maxlength="300" />
        </label>
      </div>`,
    onSubmit: async (formEl) => {
      const name = formEl.name.value.trim();
      if (!name) {
        toast(t('common.required'), 'error');
        return false;
      }
      const uid = authState.user?.uid || 'developer';
      try {
        let image = '';
        const imageFile = formEl.image?.files?.[0];
        if (imageFile) image = await uploadToStorage('delivered', imageFile, uid);
        let apkUrl = '';
        const apkFile = formEl.apk?.files?.[0];
        if (apkFile) apkUrl = await uploadToStorage('delivered-apk', apkFile, uid);

        await addDocData(COL.delivered, {
          category: activeCategory,
          name,
          description: formEl.description.value.trim(),
          image,
          link: formEl.link.value.trim(),
          apkUrl,
          client: {
            name: formEl.clientName?.value.trim() || '',
            url: formEl.clientUrl?.value.trim() || ''
          },
          createdAt: new Date().toISOString()
        });
        toast(t('profile.saved'), 'success');
        loadCategory(root);
        return true;
      } catch {
        toast(t('common.error'), 'error');
        return false;
      }
    }
  });
}
