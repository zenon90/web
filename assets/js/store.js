/**
 * Zenon — data layer. Every Firestore/Storage call used by the pages lives here
 * so field names and return shapes stay consistent.
 */
import { fb } from './firebase.js';
import { CONFIG } from './config.js';

export const COL = {
  users: 'users',
  usernames: 'usernames',
  posts: 'posts',
  comments: 'comments',
  works: 'works',
  collabs: 'collabs',
  delivered: 'delivered',
  requests: 'requests',
  apiKeys: 'apiKeys',
  settings: 'settings',
  messages: 'messages'
};

/* ------------------------------------------------------------------ users */

export async function getUserDoc(uid) {
  if (!uid) return null;
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDoc(fsMod.doc(db, COL.users, uid));
  return snap.exists() ? { uid: snap.id, ...snap.data() } : null;
}

export async function saveUserDoc(uid, data, merge = true) {
  const { db, fsMod } = await fb();
  await fsMod.setDoc(fsMod.doc(db, COL.users, uid), data, { merge });
}

export async function updateUserDoc(uid, data) {
  const { db, fsMod } = await fb();
  await fsMod.updateDoc(fsMod.doc(db, COL.users, uid), data);
}

export async function deleteUserDoc(uid) {
  const { db, fsMod } = await fb();
  await fsMod.deleteDoc(fsMod.doc(db, COL.users, uid));
}

export async function listUsers() {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(fsMod.collection(db, COL.users));
  return snap.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));
}

export async function getUsernameDoc(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!key) return null;
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDoc(fsMod.doc(db, COL.usernames, key));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function claimUsername(uid, username, email) {
  const key = String(username || '').trim().toLowerCase();
  const { db, fsMod } = await fb();
  await fsMod.setDoc(fsMod.doc(db, COL.usernames, key), {
    uid,
    email: email || '',
    createdAt: fsMod.serverTimestamp()
  });
}

export async function releaseUsername(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!key) return;
  const { db, fsMod } = await fb();
  await fsMod.deleteDoc(fsMod.doc(db, COL.usernames, key));
}

export async function listProgrammerRequests() {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(
    fsMod.query(fsMod.collection(db, COL.users), fsMod.where('programmerRequest', '==', 'pending'))
  );
  return snap.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));
}

/* ------------------------------------------------------------- collections */

function buildQuery(db, fsMod, name, options = {}) {
  const clauses = [];
  if (Array.isArray(options.where)) {
    for (const [field, op, value] of options.where) {
      clauses.push(fsMod.where(field, op, value));
    }
  }
  if (options.orderBy) {
    clauses.push(fsMod.orderBy(options.orderBy, options.orderDir || 'desc'));
  }
  if (options.limit) {
    clauses.push(fsMod.limit(options.limit));
  }
  return clauses.length ? fsMod.query(fsMod.collection(db, name), ...clauses) : fsMod.collection(db, name);
}

export async function listDocs(name, options = {}) {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(buildQuery(db, fsMod, name, options));
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export function watchDocs(name, options, onData, onError) {
  let unsubscribe = () => {};
  let cancelled = false;
  (async () => {
    try {
      const { db, fsMod } = await fb();
      if (cancelled) return;
      const ref = buildQuery(db, fsMod, name, options);
      unsubscribe = fsMod.onSnapshot(ref, (snap) => {
        onData(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      }, (error) => {
        if (onError) onError(error);
      });
    } catch (error) {
      if (onError) onError(error);
    }
  })();
  return () => {
    cancelled = true;
    unsubscribe();
  };
}

export async function addDocData(name, data) {
  const { db, fsMod } = await fb();
  const ref = await fsMod.addDoc(fsMod.collection(db, name), {
    ...data,
    createdAt: fsMod.serverTimestamp()
  });
  return ref.id;
}

export async function setDocData(name, id, data) {
  const { db, fsMod } = await fb();
  await fsMod.setDoc(fsMod.doc(db, name, id), { ...data, createdAt: fsMod.serverTimestamp() }, { merge: true });
  return id;
}

export async function updateDocData(name, id, data) {
  const { db, fsMod } = await fb();
  await fsMod.updateDoc(fsMod.doc(db, name, id), data);
}

export async function deleteDocData(name, id) {
  const { db, fsMod } = await fb();
  await fsMod.deleteDoc(fsMod.doc(db, name, id));
}

/* --------------------------------------------------------------- reactions */

export async function setReaction(postId, uid, emoji) {
  const { db, fsMod } = await fb();
  await fsMod.updateDoc(fsMod.doc(db, COL.posts, postId), { [`reactions.${uid}`]: emoji });
}

export async function clearReaction(postId, uid) {
  const { db, fsMod } = await fb();
  await fsMod.updateDoc(fsMod.doc(db, COL.posts, postId), { [`reactions.${uid}`]: fsMod.deleteField() });
}

/* ---------------------------------------------------------------- comments */

export async function listComments(postId) {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(
    fsMod.query(fsMod.collection(db, COL.posts, postId, COL.comments), fsMod.orderBy('createdAt', 'asc'))
  );
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function addComment(postId, data) {
  const { db, fsMod } = await fb();
  const ref = await fsMod.addDoc(fsMod.collection(db, COL.posts, postId, COL.comments), {
    ...data,
    createdAt: fsMod.serverTimestamp()
  });
  return ref.id;
}

export async function deleteComment(postId, commentId) {
  const { db, fsMod } = await fb();
  await fsMod.deleteDoc(fsMod.doc(db, COL.posts, postId, COL.comments, commentId));
}

export async function deleteAllComments(postId) {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(fsMod.collection(db, COL.posts, postId, COL.comments));
  await Promise.all(snap.docs.map((doc) => fsMod.deleteDoc(doc.ref)));
}

/* ----------------------------------------------------------------- storage */

export async function uploadFile(path, file, onProgress) {
  const { storage, stMod } = await fb();
  const ref = stMod.ref(storage, path);
  const task = stMod.uploadBytesResumable(ref, file, { contentType: file.type || 'application/octet-stream' });
  return new Promise((resolve, reject) => {
    task.on('state_changed', (snapshot) => {
      if (onProgress) {
        const percent = snapshot.totalBytes ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100) : 0;
        onProgress(percent);
      }
    }, reject, async () => {
      try {
        const url = await stMod.getDownloadURL(task.snapshot.ref);
        resolve(url);
      } catch (error) {
        reject(error);
      }
    });
  });
}

export async function uploadToStorage(folder, file, uid, onProgress) {
  const safeName = String(file.name || 'file').replace(/[^\w.\-]+/g, '_').slice(-60);
  const path = `${folder}/${uid || 'anon'}/${Date.now()}-${safeName}`;
  return uploadFile(path, file, onProgress);
}

/* ---------------------------------------------------------------- settings */

export async function getAssistantSettings() {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDoc(fsMod.doc(db, COL.settings, 'assistant'));
  return snap.exists() ? snap.data() : {};
}

export async function saveAssistantSettings(data) {
  const { db, fsMod } = await fb();
  await fsMod.setDoc(fsMod.doc(db, COL.settings, 'assistant'), {
    ...data,
    updatedAt: fsMod.serverTimestamp()
  }, { merge: true });
}

/* -------------------------------------------------------------- api keys */

export function generateApiKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `z90_${hex}`;
}

export async function listApiKeys(uid) {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(
    fsMod.query(fsMod.collection(db, COL.apiKeys), fsMod.where('uid', '==', uid))
  );
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })).filter((key) => !key.revoked);
}

export async function createApiKey(uid, username, name) {
  const key = generateApiKey();
  const { db, fsMod } = await fb();
  const ref = await fsMod.addDoc(fsMod.collection(db, COL.apiKeys), {
    uid,
    username,
    name: name || 'API key',
    key,
    revoked: false,
    createdAt: fsMod.serverTimestamp()
  });
  return { id: ref.id, key };
}

export async function revokeApiKey(id) {
  const { db, fsMod } = await fb();
  await fsMod.updateDoc(fsMod.doc(db, COL.apiKeys, id), { revoked: true, revokedAt: fsMod.serverTimestamp() });
}

export async function findApiKey(value) {
  const { db, fsMod } = await fb();
  const snap = await fsMod.getDocs(
    fsMod.query(fsMod.collection(db, COL.apiKeys), fsMod.where('key', '==', value), fsMod.limit(1))
  );
  if (snap.empty) return null;
  const doc = snap.docs[0];
  const data = { id: doc.id, ...doc.data() };
  return data.revoked ? null : data;
}

/* ------------------------------------------------------------- constants */

export const WORK_SECTIONS = [
  { id: 'sites', labelKey: 'works.sites', icon: 'globe' },
  { id: 'apps', labelKey: 'works.apps', icon: 'download' },
  { id: 'whatsapp', labelKey: 'works.whatsapp', icon: 'whatsapp' },
  { id: 'telegram', labelKey: 'works.telegram', icon: 'telegram' },
  { id: 'discord', labelKey: 'works.discord', icon: 'chat' }
];

export const DELIVERED_CATEGORIES = [
  { id: 'apps', labelKey: 'delivered.apps', icon: 'download' },
  { id: 'sites', labelKey: 'delivered.sites', icon: 'globe' },
  { id: 'bots', labelKey: 'delivered.bots', icon: 'chat' }
];

export const SERVICE_TYPES = [
  { id: 'apps', labelKey: 'services.apps', textKey: 'services.apps.text', icon: 'download' },
  { id: 'sites', labelKey: 'services.sites', textKey: 'services.sites.text', icon: 'globe' },
  { id: 'bots', labelKey: 'services.bots', textKey: 'services.bots.text', icon: 'chat' }
];

export function mediaLimits() {
  return CONFIG.limits;
}
