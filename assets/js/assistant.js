/**
 * Zenon — smart assistant.
 * An anime-style animated face with a Gemini-powered chat, voice input and a
 * natural-sounding spoken reply. Site knowledge is editable from the admin panel.
 */
import { CONFIG, FIREBASE_READY } from './config.js';
import { t, getLang } from './i18n.js';
import { icon, esc, toast } from './ui.js';
import { authState } from './auth.js';
import * as store from './store.js';

const FACE = `
<svg class="face" viewBox="0 0 96 96" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="znHair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c77dff"/><stop offset="1" stop-color="#7b2cbf"/>
    </linearGradient>
    <linearGradient id="znSkin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9e3"/><stop offset="1" stop-color="#ffd7cd"/>
    </linearGradient>
  </defs>
  <path class="hair-back" d="M48 6C28 6 14 22 14 44c0 14 3 25 8 33l6-9 2 13 6-10 3 11 6-9 3 9 6-9 3 9 6-11 6 10 2-13 6 9c5-8 8-19 8-33C86 22 72 6 48 6z" fill="url(#znHair)"/>
  <ellipse cx="48" cy="46" rx="26" ry="28" fill="url(#znSkin)"/>
  <path d="M22 42c0-16 11-27 26-27s26 11 26 27c0-8-6-12-11-13-6-6-12-8-20-7-9 1-16 6-21 20z" fill="url(#znHair)"/>
  <g class="brows">
    <path d="M32 38c3-2 8-2 11 0" stroke="#8a4bbd" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M53 38c3-2 8-2 11 0" stroke="#8a4bbd" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>
  <g class="eyes">
    <ellipse class="eye" cx="38" cy="48" rx="5.4" ry="6.6" fill="#3b1b5c"/>
    <ellipse class="eye" cx="58" cy="48" rx="5.4" ry="6.6" fill="#3b1b5c"/>
    <circle cx="39.8" cy="45.6" r="1.9" fill="#ffffff"/>
    <circle cx="59.8" cy="45.6" r="1.9" fill="#ffffff"/>
    <circle cx="36.4" cy="50.6" r="1.1" fill="#d8a7ff"/>
    <circle cx="56.4" cy="50.6" r="1.1" fill="#d8a7ff"/>
  </g>
  <g class="lids">
    <rect class="lid" x="31" y="40" width="14" height="0" rx="7" fill="#ffd7cd"/>
    <rect class="lid" x="51" y="40" width="14" height="0" rx="7" fill="#ffd7cd"/>
  </g>
  <ellipse cx="32" cy="56" rx="4.6" ry="2.6" fill="#ff9db8" opacity="0.5"/>
  <ellipse cx="64" cy="56" rx="4.6" ry="2.6" fill="#ff9db8" opacity="0.5"/>
  <path class="mouth" d="M45 60c1.6 2 4.4 2 6 0" stroke="#c2586f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M28 20c6-6 13-9 20-9" stroke="#e9c8ff" stroke-width="1.4" fill="none" opacity="0.6"/>
</svg>`;

const state = {
  open: false,
  busy: false,
  history: [],
  listening: false,
  voiceOut: true,
  recognition: null,
  panel: null,
  face: null,
  log: null,
  status: null,
  input: null,
  mic: null
};

function panelHtml() {
  return `
  <div class="assistant__head">
    <div class="assistant__face">${FACE}</div>
    <div class="assistant__meta">
      <strong>${esc(t('assistant.title'))}</strong>
      <span class="assistant__status" data-status>${esc(t('assistant.status.idle'))}</span>
    </div>
    <button type="button" class="icon-btn" data-assistant-close aria-label="${esc(t('nav.close'))}">${icon('close', 18)}</button>
  </div>
  <div class="assistant__log" data-log></div>
  <div class="assistant__chips">
    <button type="button" class="chip" data-chip="${esc(t('assistant.chip.services'))}">${esc(t('assistant.chip.services'))}</button>
    <button type="button" class="chip" data-chip="${esc(t('assistant.chip.works'))}">${esc(t('assistant.chip.works'))}</button>
    <button type="button" class="chip" data-chip="${esc(t('assistant.chip.request'))}">${esc(t('assistant.chip.request'))}</button>
  </div>
  <form class="assistant__input" data-form>
    <button type="button" class="mic-btn" data-mic aria-label="${esc(t('assistant.voice'))}" title="${esc(t('assistant.voice'))}">${icon('mic', 18)}</button>
    <input class="input" data-text type="text" autocomplete="off" placeholder="${esc(t('assistant.placeholder'))}" maxlength="600" />
    <button type="submit" class="btn btn--primary btn--icon" aria-label="${esc(t('assistant.send'))}">${icon('send', 18)}</button>
  </form>`;
}

function ensurePanel() {
  if (state.panel) return state.panel;
  const panel = document.createElement('section');
  panel.className = 'assistant';
  panel.setAttribute('aria-live', 'polite');
  panel.innerHTML = panelHtml();
  panel.querySelector('[data-assistant-close]').addEventListener('click', close);
  panel.querySelector('[data-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const value = state.input.value.trim();
    if (value) {
      state.input.value = '';
      send(value);
    }
  });
  panel.querySelectorAll('[data-chip]').forEach((chip) => {
    chip.addEventListener('click', () => send(chip.dataset.chip));
  });
  panel.querySelector('[data-mic]').addEventListener('click', toggleListening);

  state.panel = panel;
  state.face = panel.querySelector('.assistant__face');
  state.log = panel.querySelector('[data-log]');
  state.status = panel.querySelector('[data-status]');
  state.input = panel.querySelector('[data-text]');
  state.mic = panel.querySelector('[data-mic]');

  if (!state.history.length) {
    addMessage('bot', t('assistant.greeting'));
  }
  return panel;
}

function launcherHtml() {
  return `<span class="assistant__launcher-face">${FACE}</span><span class="floater__ring" aria-hidden="true"></span>`;
}

function open() {
  ensurePanel();
  if (!state.panel.isConnected) floaters().append(state.panel);
  state.panel.classList.add('is-open');
  state.open = true;
  setTimeout(() => state.input?.focus(), 120);
}

function close() {
  state.panel?.classList.remove('is-open');
  state.open = false;
}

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

function addMessage(role, text) {
  ensurePanel();
  const item = document.createElement('div');
  item.className = `msg ${role === 'me' ? 'msg--me' : 'msg--bot'}`;
  item.innerHTML = `<p>${esc(text)}</p>`;
  state.log.append(item);
  state.log.scrollTop = state.log.scrollHeight;
  state.history.push({ role, text });
  if (state.history.length > 24) state.history.shift();
}

function setStatus(key) {
  if (!state.status) return;
  state.status.textContent = t(key);
}

function setSpeaking(on) {
  state.panel?.classList.toggle('is-speaking', on);
  state.face?.classList.toggle('is-speaking', on);
}

/* ------------------------------------------------------------------ speech */

let voicesCache = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return [];
  voicesCache = window.speechSynthesis.getVoices() || [];
  return voicesCache;
}

function pickVoice(lang) {
  const voices = loadVoices();
  const target = lang === 'ar' ? 'ar' : 'en';
  const sameLang = voices.filter((voice) => voice.lang.toLowerCase().startsWith(target));
  const preferred = sameLang.find((voice) =>
    /zariyah|hoda|salma|amina|layla|laila|shakir|google|samantha|female|sara|maryam/i.test(voice.name)
  );
  return preferred || sameLang[0] || voices.find((voice) => voice.default) || null;
}

export function speak(text) {
  if (!state.voiceOut || !('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const clean = String(text).replace(/[*_`#>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
  const utterance = new SpeechSynthesisUtterance(clean);
  const voice = pickVoice(getLang());
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = getLang() === 'ar' ? 'ar-SA' : 'en-US';
  }
  utterance.rate = 1.02;
  utterance.pitch = 1.14;
  utterance.volume = 1;
  utterance.onstart = () => {
    setSpeaking(true);
    setStatus('assistant.status.speaking');
  };
  utterance.onend = () => {
    setSpeaking(false);
    setStatus('assistant.status.idle');
  };
  utterance.onerror = () => {
    setSpeaking(false);
    setStatus('assistant.status.idle');
  };
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  setSpeaking(false);
}

function recognitionAvailable() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function toggleListening() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast(t('assistant.voice.unsupported'), 'info');
    return;
  }
  if (state.listening) {
    state.recognition?.stop();
    return;
  }
  const recognition = new Recognition();
  recognition.lang = getLang() === 'ar' ? 'ar-SA' : 'en-US';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    state.listening = true;
    state.mic?.classList.add('is-rec');
    setStatus('assistant.status.listening');
  };
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) send(transcript);
  };
  recognition.onerror = (event) => {
    state.listening = false;
    state.mic?.classList.remove('is-rec');
    setStatus('assistant.status.idle');
    if (event.error === 'not-allowed') toast(t('assistant.mic.denied'), 'error');
  };
  recognition.onend = () => {
    state.listening = false;
    state.mic?.classList.remove('is-rec');
    setStatus('assistant.status.idle');
  };
  state.recognition = recognition;
  try {
    recognition.start();
  } catch {
    state.listening = false;
    state.mic?.classList.remove('is-rec');
  }
}

/* ------------------------------------------------------------------ Gemini */

async function assistantSettings() {
  if (!FIREBASE_READY) return { knowledge: '', model: CONFIG.gemini.model };
  try {
    const data = await store.getSettings('assistant');
    return {
      knowledge: data?.knowledge || '',
      model: data?.model || CONFIG.gemini.model
    };
  } catch {
    return { knowledge: '', model: CONFIG.gemini.model };
  }
}

function systemPrompt(settings) {
  const knowledge = (settings.knowledge || '').trim() || CONFIG.assistantKnowledge;
  return `أنت "زينون"، المساعدة الذكية الرسمية لموقع Zenon. Zenon مطور برامج يبني المواقع والتطبيقات وبوتات واتساب وتليجرام وديسكورد.
قواعد الحديث:
- تحدثي بصفتك إنسانة طبيعية وودودة ومحترمة، بجُمل قصيرة وواضحة.
- لا تقولي إنك نموذج لغوي أو ذكاء اصطناعي، ولا تبدأي ردودك بعبارات روبوتية مثل "بالتأكيد" أو "كمساعد ذكي".
- أجب بنفس لغة المستخدم ولهجته (عربي فصيح مبسّط أو عامية خفيفة، أو إنجليزي).
- لا تستخدمي الإيموجي في الردود، ولا العناوين المزخرفة.
- إن سُئلت عن شيء لا تعرفينه عن Zenon، اطلبي من المستخدم التواصل عبر صفحة "تواصل مع المطور" بدلاً من اختراع معلومات.
- عند سؤال المستخدم عن طلب خدمة أو سعر أو مدة تنفيذ، وجّهيه إلى صفحة الخدمات وزر "طلب الآن" ثم التواصل المباشر.
- لا تطلبي من المستخدم أي كلمات مرور أو بيانات دفع.

معلومات الموقع:
- الصفحات: القائمة الرئيسية، قناة التحديثات، أعمال المطور، أعمال التعاون، الخدمات، خدمات تم تقديمها، تواصل مع المطور.
- القناة تنشر فيها التحديثات من المطور والمشرفين، ويمكن للمستخدمين المسجلين التعليق والتفاعل.
- الخدمات: تطبيقات الهاتف، المواقع الإلكترونية، بوتات واتساب وتليجرام وديسكورد.
- التواصل: واتساب وتليجرام على الرقم 201117092028، والبريد ${CONFIG.links.email}.
- منصة API تتيح مفاتيح zenon90 API لتسجيل الدخول بحساب Zenon في المواقع والتطبيقات الأخرى، وهي متاحة لحسابات المبرمجين.

معرفة إضافية يحدّثها المطور:
${knowledge}`;
}

async function geminiReply(message) {
  const settings = await assistantSettings();
  const key = CONFIG.gemini.apiKey;
  if (!key) {
    const error = new Error('missing-key');
    error.key = 'assistant.nokey';
    throw error;
  }
  const model = settings.model || CONFIG.gemini.model;
  const url = `${CONFIG.gemini.endpoint}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const contents = state.history.slice(-12).map((entry) => ({
    role: entry.role === 'me' ? 'user' : 'model',
    parts: [{ text: entry.text }]
  }));
  if (!contents.length || contents[contents.length - 1].role !== 'user') {
    contents.push({ role: 'user', parts: [{ text: message }] });
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      systemInstruction: { parts: [{ text: systemPrompt(settings) }] },
      generationConfig: { temperature: 0.9, topP: 0.95, maxOutputTokens: 700 }
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    const error = new Error(`gemini-${response.status}: ${detail.slice(0, 180)}`);
    error.key = response.status === 429 ? 'assistant.busy' : 'assistant.failed';
    throw error;
  }
  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.map((part) => part.text || '').join('').trim();
  if (!text) {
    const error = new Error('empty-reply');
    error.key = 'assistant.failed';
    throw error;
  }
  return text;
}

async function send(message) {
  if (state.busy) return;
  ensurePanel();
  stopSpeaking();
  addMessage('me', message);
  state.busy = true;
  state.panel.classList.add('is-busy');
  setStatus('assistant.status.thinking');
  try {
    const reply = await geminiReply(message);
    addMessage('bot', reply);
    speak(reply);
  } catch (error) {
    console.warn('assistant error', error);
    const key = error.key || (FIREBASE_READY ? 'assistant.failed' : 'assistant.nokey');
    addMessage('bot', t(key));
    setStatus('assistant.status.idle');
  } finally {
    state.busy = false;
    state.panel.classList.remove('is-busy');
  }
}

export function initAssistant() {
  if (document.querySelector('[data-assistant-launcher]')) return;
  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  }

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'floater floater--assistant';
  launcher.dataset.assistantLauncher = '1';
  launcher.setAttribute('aria-label', t('assistant.open'));
  launcher.title = t('assistant.open');
  launcher.innerHTML = launcherHtml();
  launcher.addEventListener('click', () => {
    if (state.open) close();
    else open();
  });
  floaters().append(launcher);

  ensurePanel();
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.open) close();
  });
  window.addEventListener('beforeunload', stopSpeaking);
  if (authState.profile?.name) {
    /* personalised greeting is handled by the generic one */
  }
}
