/** Zenon page entry: admin */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderAdmin } from '../views/admin.js';

mountPage({
  page: 'admin',
  title: () => t('admin.title'),
  requiresAuth: true,
  render: renderAdmin
});
