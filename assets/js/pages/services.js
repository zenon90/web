/** Zenon page entry: services */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderServices } from '../views/services.js';

mountPage({
  page: 'services',
  title: () => t('nav.services'),
  requiresAuth: false,
  render: renderServices
});
