/** Zenon page entry: works */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderWorks } from '../views/works.js';

mountPage({
  page: 'works',
  title: () => t('nav.works'),
  requiresAuth: false,
  render: renderWorks
});
