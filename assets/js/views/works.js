/**
 * Zenon — developer works in five sections. Each section shows the developer's
 * add card (name, description, image, link, and an APK file for apps).
 */
import { t, localizedField } from '../i18n.js';
import { icon, esc, openModal, confirmDialog, toast, emptyState, loadingBlock, safeUrl } from '../ui.js';
import { authState, isDev } from '../auth.js';
import { WORK_SECTIONS, COL, listDocs, addDocData, deleteDocData, uploadToStorage } from '../store.js';

let activeSection = 'sites';

export async function renderWorks({ root }) {
  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('works.title'))}</h1>
      <p class="page-head__sub">${esc(t('works.subtitle'))}</p>
    </header>
    <div class="tabs" role="tablist">
      ${WORK_SECTIONS.map((section) => `
        <button type="button" class="tab${section.id === activeSection ? ' is-active' : ''}"
                role="tab" data-section="${esc(section.id)}">
          ${icon(section.icon, 16)}<span>${esc(t(section.labelKey))}</span>
        </button>`).join('')}
    </div>
    <div class="grid grid--cards" data-list>${loadingBlock()}</div>`;

  root.querySelectorAll('[data-section]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeSection = tab.dataset.section;
      root.querySelectorAll('[data-section]').forEach((node) => {
        node.classList.toggle('is-active', node.dataset.section === activeSection);
      });
      loadSection(root);
    });
  });

  loadSection(root);
}

async function loadSection(root) {
  const list = root.querySelector('[data-list]');
  if (!list) return;
  list.innerHTML = loadingBlock();
  let rows = [];
  try {
    rows = await listDocs(COL.works, {
      where: [['section', '==', activeSection]],
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 60
    });
  } catch {
    list.innerHTML = emptyState(t('auth.notConfigured'));
    return;
  }

  const cards = rows.map((row) => workCard(row)).join('');
  const add = isDev() ? `
    <button type="button" class="card card--pad add-card" data-add>
      <span class="card__icon">${icon('plus', 22)}</span>
      <span class="card__title">${esc(t('works.add'))}</span>
    </button>` : '';
  list.innerHTML = cards || add ? cards + add : emptyState(t('works.empty'));

  list.querySelectorAll('[data-del]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!(await confirmDialog(t('admin.delete'), t('updates.deleteConfirm')))) return;
      try {
        await deleteDocData(COL.works, button.dataset.del);
        loadSection(root);
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });
  list.querySelector('[data-add]')?.addEventListener('click', () => openWorkForm(root));
}

function workCard(row) {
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
      </div>
      <div class="media-card__foot">
        ${link ? `<a class="btn btn--ghost btn--sm" href="${esc(link)}" target="_blank" rel="noopener">${icon('link', 15)}<span>${esc(t('delivered.visit'))}</span></a>` : ''}
        ${apk ? `<a class="btn btn--primary btn--sm" href="${esc(apk)}" target="_blank" rel="noopener" download>${icon('download', 15)}<span>APK</span></a>` : ''}
        ${isDev() ? `<button type="button" class="icon-btn icon-btn--danger" data-del="${esc(row.id)}" aria-label="${esc(t('admin.delete'))}">${icon('trash', 16)}</button>` : ''}
      </div>
    </article>`;
}

function openWorkForm(root) {
  const needsApk = activeSection === 'apps';
  return openModal({
    title: t('works.form.title'),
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
      ${needsApk
        ? `<label class="field">
             <span class="field__label">${esc(t('works.form.apk'))}</span>
             <input class="input" type="file" name="apk" accept=".apk,application/vnd.android.package-archive" />
           </label>`
        : `<label class="field">
             <span class="field__label">${esc(t('works.form.link'))}</span>
             <input class="input" name="link" dir="ltr" placeholder="https://" maxlength="300" />
           </label>`}`,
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
        if (imageFile) image = await uploadToStorage('works', imageFile, uid);
        let apkUrl = '';
        const apkFile = formEl.apk?.files?.[0];
        if (apkFile) apkUrl = await uploadToStorage('works-apk', apkFile, uid);

        await addDocData(COL.works, {
          section: activeSection,
          name,
          description: formEl.description.value.trim(),
          image,
          link: formEl.link?.value.trim() || '',
          apkUrl,
          createdAt: new Date().toISOString()
        });
        toast(t('profile.saved'), 'success');
        loadSection(root);
        return true;
      } catch {
        toast(t('common.error'), 'error');
        return false;
      }
    }
  });
}
