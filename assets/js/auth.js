/**
 * Zenon — authentication and roles.
 * Username + password, email verification, Google and Apple providers, plus the
 * developer/moderator/programmer permission helpers used across the site.
 */
import { fb, FIREBASE_READY as READY_FLAG } from './firebase.js';
import { FIREBASE_READY, CONFIG } from './config.js';
import * as store from './store.js';

export const authState = {
  configured: FIREBASE_READY,
  ready: false,
  user: null,
  profile: null,
  error: null
};

const listeners = new Set();
let startPromise = null;

export function onAuthChange(callback) {
  listeners.add(callback);
  if (authState.ready) {
    try {
      callback(authState);
    } catch (error) {
      console.error(error);
    }
  }
  return () => listeners.delete(callback);
}

function emit() {
  for (const callback of listeners) {
    try {
      callback(authState);
    } catch (error) {
      console.error(error);
    }
  }
}

export function isDevEmail(email) {
  return String(email || '').trim().toLowerCase() === CONFIG.developerEmail;
}

function actionCodeSettings() {
  const url = `${location.origin}/auth?verified=1`;
  return { url, handleCodeInApp: false };
}

async function loadProfile(user) {
  const existing = await store.getUserDoc(user.uid);
  if (existing) {
    const patch = {};
    if (isDevEmail(user.email) && user.emailVerified && existing.role !== 'dev') patch.role = 'dev';
    if (isDevEmail(user.email) && !existing.tag) patch.tag = CONFIG.brand;
    if (Object.keys(patch).length) {
      try {
        await store.updateUserDoc(user.uid, patch);
      } catch {
        /* rules may block; ignore */
      }
      return { ...existing, ...patch };
    }
    return existing;
  }

  if (isDevEmail(user.email)) {
    const profile = {
      uid: user.uid,
      email: user.email,
      username: CONFIG.developerHandle,
      usernameLower: CONFIG.developerHandle,
      name: CONFIG.brand,
      bio: '',
      photoURL: user.photoURL || '',
      role: user.emailVerified ? 'dev' : 'user',
      tag: CONFIG.brand,
      programmer: true,
      programmerRequest: 'approved',
      providers: (user.providerData || []).map((p) => p.providerId)
    };
    try {
      await store.saveUserDoc(user.uid, profile, false);
      await store.claimUsername(user.uid, CONFIG.developerHandle, user.email);
    } catch (error) {
      console.warn('dev profile bootstrap failed', error);
    }
    return profile;
  }
  return null;
}

export function initAuth() {
  if (startPromise) return startPromise;
  startPromise = (async () => {
    if (!FIREBASE_READY) {
      authState.ready = true;
      emit();
      return authState;
    }
    try {
      const { auth, authMod } = await fb();
      await new Promise((resolve) => {
        let settled = false;
        const settle = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        authMod.onAuthStateChanged(auth, async (user) => {
          try {
            authState.user = user;
            authState.profile = user ? await loadProfile(user) : null;
            if (user && authState.profile?.banned) {
              await authMod.signOut(auth);
              authState.user = null;
              authState.profile = null;
              authState.bannedNotice = true;
            }
          } catch (error) {
            authState.error = error;
          }
          authState.ready = true;
          emit();
          settle();
        }, (error) => {
          authState.error = error;
          authState.ready = true;
          emit();
          settle();
        });
        setTimeout(settle, 6000);
      });
    } catch (error) {
      authState.error = error;
      authState.ready = true;
      emit();
    }
    return authState;
  })();
  return startPromise;
}

/* ------------------------------------------------------------------ roles */

export function isDev() {
  return authState.profile?.role === 'dev';
}

export function isMod() {
  return authState.profile?.role === 'mod';
}

export function isStaff() {
  return isDev() || isMod();
}

export function isProgrammer() {
  return isDev() || Boolean(authState.profile?.programmer);
}

export function isSignedIn() {
  return Boolean(authState.user);
}

export function displayName() {
  return authState.profile?.name || authState.profile?.username || authState.user?.displayName || '';
}

/* -------------------------------------------------------------- validation */

export const NAME_EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D]/u;

export function validateName(value) {
  const name = String(value || '').trim();
  if (!name) return 'common.required';
  if ([...name].length > CONFIG.limits.nameMax) return 'profile.nameTooLong';
  if (NAME_EMOJI.test(name)) return 'profile.nameEmoji';
  return null;
}

export function validateUsername(value) {
  const username = String(value || '').trim();
  if (!username) return 'common.required';
  if (username.length > CONFIG.limits.usernameMax) return 'profile.usernameInvalid';
  if (!/^[A-Za-z0-9_]+$/.test(username)) return 'profile.usernameInvalid';
  if (!/^[A-Za-z_]/.test(username)) return 'profile.usernameInvalid';
  return null;
}

export function validateBio(value) {
  const bio = String(value || '').trim();
  if ([...bio].length > CONFIG.limits.bioMax) return 'profile.bioTooLong';
  return null;
}

/* ------------------------------------------------------------------- auth */

export async function signInWithUsername(username, password) {
  const { auth, authMod } = await fb();
  const raw = String(username || '').trim();
  let email = '';
  if (raw.includes('@')) {
    email = raw;
  } else {
    const record = await store.getUsernameDoc(raw);
    email = record?.email || '';
  }
  if (!email) {
    const error = new Error('user-not-found');
    error.code = 'auth/user-not-found';
    throw error;
  }
  const credential = await authMod.signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function beginEmailSignup(email, password) {
  const { auth, authMod } = await fb();
  const credential = await authMod.createUserWithEmailAndPassword(auth, email, password);
  try {
    await authMod.sendEmailVerification(credential.user, actionCodeSettings());
  } catch (error) {
    console.warn('verification email failed', error);
  }
  return credential.user;
}

export async function resendVerification() {
  const { auth, authMod } = await fb();
  if (!auth.currentUser) return false;
  await authMod.sendEmailVerification(auth.currentUser, actionCodeSettings());
  return true;
}

export async function refreshVerification() {
  const { auth, authMod } = await fb();
  const user = auth.currentUser;
  if (!user) return false;
  await user.reload();
  const fresh = auth.currentUser;
  if (fresh?.emailVerified) {
    authState.user = fresh;
    if (isDevEmail(fresh.email)) {
      await store.updateUserDoc(fresh.uid, { role: 'dev' }).catch(() => {});
      authState.profile = await loadProfile(fresh);
    }
    emit();
    return true;
  }
  return false;
}

export async function signInWithProvider(providerId) {
  const { auth, authMod } = await fb();
  let provider;
  if (providerId === 'google') {
    provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
  } else {
    provider = new authMod.OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
  }
  const credential = await authMod.signInWithPopup(auth, provider);
  return credential.user;
}

export async function completeAccount({ username, password, name, tag }) {
  const { auth, authMod } = await fb();
  const user = auth.currentUser;
  if (!user) throw new Error('not-signed-in');
  const errorKey = validateUsername(username);
  if (errorKey) {
    const error = new Error(errorKey);
    error.key = errorKey;
    throw error;
  }
  const taken = await store.getUsernameDoc(username);
  if (taken && taken.uid !== user.uid) {
    const error = new Error('username-taken');
    error.key = 'auth.error.usernametaken';
    throw error;
  }
  if (password) {
    if (String(password).length < 8) {
      const error = new Error('weak-password');
      error.key = 'auth.error.weak';
      throw error;
    }
    try {
      if ((user.providerData || []).some((p) => p.providerId === 'password')) {
        await authMod.updatePassword(user, password);
      } else if (user.email) {
        const credential = authMod.EmailAuthProvider.credential(user.email, password);
        await authMod.linkWithCredential(user, credential);
      }
    } catch (error) {
      if (!String(error?.code || '').includes('provider-already-linked')) throw error;
    }
  }

  const finalName = (name || user.displayName || username).trim();
  const profile = {
    uid: user.uid,
    email: user.email || '',
    username,
    usernameLower: username.toLowerCase(),
    name: finalName,
    bio: '',
    photoURL: user.photoURL || '',
    role: isDevEmail(user.email) && user.emailVerified ? 'dev' : 'user',
    tag: tag || '',
    programmer: false,
    programmerRequest: 'none',
    providers: (user.providerData || []).map((p) => p.providerId)
  };
  await store.claimUsername(user.uid, username, user.email);
  await store.saveUserDoc(user.uid, profile, true);
  try {
    await authMod.updateProfile(user, { displayName: finalName });
  } catch {
    /* ignore */
  }
  authState.profile = await loadProfile(user);
  emit();
  return profile;
}

export async function requestPasswordReset(email) {
  const { auth, authMod } = await fb();
  await authMod.sendPasswordResetEmail(auth, String(email || '').trim(), {
    url: `${location.origin}/auth?reset=1`
  });
  return true;
}

export async function resetForOAuthUser(newPassword) {
  const { auth, authMod } = await fb();
  const user = auth.currentUser;
  if (!user) throw new Error('not-signed-in');
  if (String(newPassword || '').length < 8) {
    const error = new Error('weak-password');
    error.key = 'auth.error.weak';
    throw error;
  }
  if ((user.providerData || []).some((p) => p.providerId === 'password')) {
    await authMod.updatePassword(user, newPassword);
  } else if (user.email) {
    const credential = authMod.EmailAuthProvider.credential(user.email, newPassword);
    await authMod.linkWithCredential(user, credential);
  }
  return true;
}

export async function signOutUser() {
  const { auth, authMod } = await fb();
  await authMod.signOut(auth);
  authState.user = null;
  authState.profile = null;
  emit();
}

export function redirectToAuth(next) {
  const target = next ? `?next=${encodeURIComponent(next)}` : '';
  location.href = `/auth${target}`;
}

/** Guard used by pages that need a signed-in profile. */
export function requireProfile(next) {
  if (!authState.user) {
    redirectToAuth(next || location.pathname);
    return false;
  }
  return true;
}

export { READY_FLAG };
