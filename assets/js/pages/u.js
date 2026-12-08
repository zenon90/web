/** Zenon page entry: u */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderProfile } from '../views/profile.js';

mountPage({
  page: 'u',
  title: () => t('profile.title'),
  requiresAuth: false,
  render: renderProfile
});
