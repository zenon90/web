/**
 * Zenon — site configuration.
 *
 * Secrets are never committed. server.js serves /env.js from the deployment
 * environment variables (Settings → Environment variables) and this module reads
 * them at runtime. Values can be overridden per-branch without touching code.
 */

const ENV = (typeof window !== 'undefined' && window.__ZENON_ENV__) || {};

function env(name, fallback = '') {
  const value = ENV[name];
  if (value == null) return fallback;
  const text = String(value).trim();
  return text || fallback;
}

export const CONFIG = {
  brand: 'Zenon',
  developerEmail: 'zenon.90x@gmail.com',
  developerHandle: 'zenon90',

  links: {
    whatsapp: 'https://wa.me/201117092028',
    telegram: 'https://t.me/201117092028',
    email: 'zenon.90x@gmail.com',
    facebook: 'https://www.facebook.com/share/1Lvm3GtkkZ/',
    instagram: 'https://www.instagram.com/zenon_v90?hvrq=NGg5OG9hYXIwNWJ3',
    about: 'https://zenon90.github.io/profile/',
    policy: 'https://zenon90.github.io/hubing/'
  },

  // GitHub Actions publishes the debug APK as a release asset named zenon.apk.
  apkUrl: env('ZENON_APK_URL', 'https://github.com/zenon90/web/releases/latest/download/zenon.apk'),

  assets: {
    hero: '/hero.jpg',
    favicon: '/fav.jpg',
    audio: '/audio.mp3'
  },

  firebase: {
    apiKey: env('FIREBASE_API_KEY'),
    authDomain: env('FIREBASE_AUTH_DOMAIN'),
    databaseURL: env('FIREBASE_DATABASE_URL'),
    projectId: env('FIREBASE_PROJECT_ID'),
    storageBucket: env('FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: env('FIREBASE_MESSAGING_SENDER_ID'),
    appId: env('FIREBASE_APP_ID'),
    measurementId: env('FIREBASE_MEASUREMENT_ID')
  },

  gemini: {
    apiKey: env('GEMINI_API_KEY'),
    model: env('GEMINI_MODEL', 'gemini-2.5-flash'),
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
  },

  limits: {
    nameMax: 35,
    usernameMax: 15,
    bioMax: 75,
    commentMax: 500,
    postMax: 4000,
    collaboratorsMax: 10,
    buttonsMax: 3,
    videoMaxSeconds: 300,
    imageMaxBytes: 6 * 1024 * 1024,
    videoMaxBytes: 60 * 1024 * 1024,
    apkMaxBytes: 80 * 1024 * 1024
  },

  storage: {
    imageMaxEdge: 1600,
    imageQuality: 0.82
  }
};

/** Firebase is usable only when the project settings are present. */
export const FIREBASE_READY = Boolean(CONFIG.firebase.apiKey && CONFIG.firebase.projectId && CONFIG.firebase.appId);

/** True when the page runs inside the packaged Android app. */
export const IS_APP = (() => {
  try {
    const params = new URLSearchParams(location.search);
    if (params.get('app') === '1' || params.get('app') === 'true') return true;
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return true;
    return /ZenonApp/i.test(navigator.userAgent || '');
  } catch {
    return false;
  }
})();

/** Absolute site origin, used for SSO redirects and shared links. */
export const ORIGIN = (() => {
  try {
    return location.origin;
  } catch {
    return '';
  }
})();
