/** Zenon page entry: sso */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderSso } from '../views/sso.js';

mountPage({
  page: 'sso',
  title: () => t('sso.title'),
  requiresAuth: false,
  render: renderSso
});
