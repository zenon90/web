/** Zenon page entry: api */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderApi } from '../views/api.js';

mountPage({
  page: 'api',
  title: () => t('api.title'),
  requiresAuth: true,
  render: renderApi
});
