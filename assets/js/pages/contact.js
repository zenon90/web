/** Zenon page entry: contact */
import { mountPage } from '../app.js';
import { t } from '../i18n.js';
import { renderContact } from '../views/contact.js';

mountPage({
  page: 'contact',
  title: () => t('nav.contact'),
  requiresAuth: false,
  render: renderContact
});
