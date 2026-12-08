/** Zenon page entry: collab */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderCollab } from '../views/collab.js';

mountPage({
  page: 'collab',
  title: () => t('nav.collab'),
  requiresAuth: false,
  render: renderCollab
});
