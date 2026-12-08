/**
 * Zenon — background music.
 * Plays audio.mp3 from the repository root while the site/app is open.
 * The floating button toggles playback and remembers the choice for the session.
 */
import { CONFIG } from './config.js';
import { t } from './i18n.js';
import { icon, toast } from './ui.js';

const STORE_KEY = 'zenon.music';

let audio = null;
let button = null;
let wanted = sessionStorage.getItem(STORE_KEY) !== 'off';
let blockedNoticeShown = false;

function floaters() {
  let box = document.getElementById('floaters');
  if (!box) {
    box = document.createElement('div');
    box.id = 'floaters';
    box.className = 'floaters';
    document.body.append(box);
  }
  return box;
}

function paint() {
  if (!button) return;
  const playing = Boolean(audio && !audio.paused);
  button.classList.toggle('is-playing', playing);
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('title', playing ? t('music.pause') : t('music.play'));
  button.setAttribute('aria-label', playing ? t('music.pause') : t('music.play'));
  button.innerHTML = `${icon(playing ? 'pause' : 'play', 20)}<span class="floater__ring" aria-hidden="true"></span>`;
}

export function playMusic({ silent = false } = {}) {
  if (!audio) return Promise.resolve(false);
  wanted = true;
  sessionStorage.setItem(STORE_KEY, 'on');
  return audio.play().then(() => {
    paint();
    return true;
  }).catch(() => {
    if (!silent && !blockedNoticeShown) {
      blockedNoticeShown = true;
      toast(t('music.blocked'), 'info');
    }
    paint();
    return false;
  });
}

export function pauseMusic() {
  if (!audio) return;
  wanted = false;
  sessionStorage.setItem(STORE_KEY, 'off');
  audio.pause();
  paint();
}

export function toggleMusic() {
  if (!audio) return;
  if (audio.paused) playMusic();
  else pauseMusic();
}

export function initMusic() {
  if (audio) return;
  audio = new Audio(CONFIG.assets.audio);
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = 0.45;
  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  audio.addEventListener('error', () => {
    if (button) button.classList.add('is-unavailable');
  });

  button = document.createElement('button');
  button.type = 'button';
  button.className = 'floater floater--music';
  button.dataset.music = '1';
  button.innerHTML = icon('play', 20);
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleMusic();
  });
  floaters().append(button);
  paint();

  const tryStart = () => {
    if (!wanted || !audio.paused) return;
    playMusic({ silent: true });
  };
  document.addEventListener('pointerdown', tryStart, { once: true, passive: true });
  document.addEventListener('keydown', tryStart, { once: true });
  if (wanted) setTimeout(tryStart, 600);
}
