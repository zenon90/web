/** Zenon page entry: auth */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderAuth } from '../views/auth.js';

mountPage({
  page: 'auth',
  title: () => t('auth.title'),
  requiresAuth: false,
  render: renderAuth
});
