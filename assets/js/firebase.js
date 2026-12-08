/**
 * Firebase bootstrap. The SDK is loaded from the CDN as ES modules so the site
 * stays build-free and works on any static host.
 */
import { CONFIG, FIREBASE_READY } from './config.js';

export { FIREBASE_READY };

const SDK = 'https://www.gstatic.com/firebasejs/10.12.5';

let loading = null;
let bundle = null;

export class NotConfiguredError extends Error {
  constructor() {
    super('firebase-not-configured');
    this.name = 'NotConfiguredError';
  }
}

export async function fb() {
  if (bundle) return bundle;
  if (!FIREBASE_READY) throw new NotConfiguredError();
  if (!loading) {
    loading = (async () => {
      const [appMod, authMod, fsMod, stMod] = await Promise.all([
        import(`${SDK}/firebase-app.js`),
        import(`${SDK}/firebase-auth.js`),
        import(`${SDK}/firebase-firestore.js`),
        import(`${SDK}/firebase-storage.js`)
      ]);
      const app = appMod.initializeApp(CONFIG.firebase);
      const auth = authMod.getAuth(app);
      let db;
      try {
        db = fsMod.initializeFirestore(app, { ignoreUndefinedProperties: true });
      } catch {
        db = fsMod.getFirestore(app);
      }
      const storage = stMod.getStorage(app);
      bundle = { app, auth, db, storage, authMod, fsMod, stMod };
      return bundle;
    })();
  }
  try {
    return await loading;
  } catch (error) {
    loading = null;
    throw error;
  }
}

export function firebaseReady() {
  return FIREBASE_READY;
}

/** Human readable message for common Firebase failures. */
export function firebaseErrorText(error, t) {
  const code = String(error?.code || '');
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-login')) {
    return t('auth.error.invalid');
  }
  if (code.includes('email-already-in-use')) return t('auth.error.emailUsed');
  if (code.includes('weak-password')) return t('auth.error.weak');
  if (code.includes('invalid-email')) return t('auth.error.email');
  if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) return t('auth.error.popup');
  if (code.includes('unauthorized-domain') || code.includes('operation-not-allowed')) return t('auth.error.unauthorized');
  if (code.includes('too-many-requests')) return t('auth.error.tooMany');
  if (code.includes('requires-recent-login')) return t('auth.error.recent');
  if (code.includes('permission-denied')) return t('common.error');
  if (error?.name === 'NotConfiguredError') return t('auth.error.notConfigured');
  return t('common.error');
}
