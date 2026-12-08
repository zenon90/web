/** Zenon page entry: home */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderHome } from '../views/home.js';

mountPage({
  page: 'home',
  title: () => t('nav.home'),
  requiresAuth: false,
  render: renderHome
});
