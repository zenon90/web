/** Zenon page entry: delivered */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderDelivered } from '../views/delivered.js';

mountPage({
  page: 'delivered',
  title: () => t('nav.delivered'),
  requiresAuth: false,
  render: renderDelivered
});
