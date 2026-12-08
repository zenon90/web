/** Zenon page entry: updates */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderUpdates } from '../views/updates.js';

mountPage({
  page: 'updates',
  title: () => t('nav.updates'),
  requiresAuth: false,
  render: renderUpdates
});
