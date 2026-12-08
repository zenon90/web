/**
 * Zenon — developer API platform (programmer badge only).
 * Creates "zenon90 API" keys, shows the SSO snippet in nine languages and can
 * revoke a key at any time.
 */
import { t, formatDate } from '../i18n.js';
import { icon, esc, toast, confirmDialog, emptyState, loadingBlock, copyText } from '../ui.js';
import { authState, isProgrammer, isSignedIn } from '../auth.js';
import { listApiKeys, createApiKey, revokeApiKey } from '../store.js';

const LANGS = [
  { id: 'js', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'php', label: 'PHP' },
  { id: 'java', label: 'Java' },
  { id: 'csharp', label: 'C#' },
  { id: 'cpp', label: 'C++' },
  { id: 'go', label: 'Go' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'swift', label: 'Swift' }
];

let active = 'js';

export async function renderApi({ root }) {
  if (!isSignedIn()) {
    root.innerHTML = emptyState(t('api.signInFirst'));
    return;
  }
  if (!isProgrammer()) {
    root.innerHTML = `
      <header class="page-head">
        <h1 class="page-head__title">${esc(t('api.title'))}</h1>
        <p class="page-head__sub">${esc(t('api.locked'))}</p>
      </header>
      <section class="card card--pad stack">
        <p class="card__text">${esc(t('api.locked.hint'))}</p>
        <a class="btn btn--primary" href="/profile">${icon('code', 16)}<span>${esc(t('api.requestBadge'))}</span></a>
      </section>`;
    return;
  }

  root.innerHTML = `
    <header class="page-head">
      <h1 class="page-head__title">${esc(t('api.title'))}</h1>
      <p class="page-head__sub">${esc(t('api.subtitle'))}</p>
    </header>
    <section class="card card--pad">
      <div class="spread">
        <h2 class="card__title">${esc(t('api.keys'))}</h2>
        <button type="button" class="btn btn--primary btn--sm" data-create>${icon('plus', 15)}<span>${esc(t('api.create'))}</span></button>
      </div>
      <div class="stack" data-keys>${loadingBlock()}</div>
    </section>
    <section class="card card--pad">
      <h2 class="card__title">${esc(t('api.sso'))}</h2>
      <p class="muted small">${esc(t('api.sso.hint'))}</p>
      <div class="chips" data-langs>
        ${LANGS.map((lang) => `<button type="button" class="chip ${lang.id === active ? 'is-active' : ''}" data-lang="${lang.id}">${esc(lang.label)}</button>`).join('')}
      </div>
      <pre class="code" data-code dir="ltr"></pre>
      <button type="button" class="btn btn--ghost btn--sm" data-copy>${icon('copy', 15)}<span>${esc(t('common.copy'))}</span></button>
    </section>`;

  await loadKeys(root);
  drawCode(root);

  root.querySelector('[data-create]').addEventListener('click', async () => {
    const button = root.querySelector('[data-create]');
    button.disabled = true;
    try {
      const created = await createApiKey(authState.user.uid, authState.profile?.username || '', 'zenon90 API');
      toast(t('api.created'), 'success');
      await loadKeys(root);
      drawCode(root, created.key);
    } catch (error) {
      toast(error?.message || t('common.error'), 'error');
    } finally {
      button.disabled = false;
    }
  });

  root.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      active = button.dataset.lang;
      root.querySelectorAll('[data-lang]').forEach((node) => node.classList.toggle('is-active', node === button));
      drawCode(root);
    });
  });

  root.querySelector('[data-copy]').addEventListener('click', async () => {
    const text = root.querySelector('[data-code]').textContent;
    await copyText(text);
    toast(t('common.copied'), 'success');
  });
}

async function loadKeys(root) {
  const holder = root.querySelector('[data-keys]');
  let keys = [];
  try {
    keys = await listApiKeys(authState.user.uid);
  } catch {
    holder.innerHTML = emptyState(t('common.error'));
    return;
  }
  if (!keys.length) {
    holder.innerHTML = emptyState(t('api.keys.empty'));
    return;
  }
  holder.innerHTML = keys.map((key) => `
    <article class="card card--soft card--pad">
      <div class="spread">
        <div class="stack stack--tight">
          <strong>${esc(key.name || 'zenon90 API')}</strong>
          <code class="mono" dir="ltr">${esc(key.key)}</code>
          <span class="muted small">${esc(formatDate(key.createdAt))}</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn--ghost btn--sm" data-copy-key="${esc(key.key)}">${icon('copy', 15)}</button>
          <button type="button" class="btn btn--danger btn--sm" data-revoke="${esc(key.id)}">${esc(t('api.revoke'))}</button>
        </div>
      </div>
    </article>`).join('');

  holder.querySelectorAll('[data-copy-key]').forEach((button) => {
    button.addEventListener('click', async () => {
      await copyText(button.dataset.copyKey);
      toast(t('common.copied'), 'success');
    });
  });

  holder.querySelectorAll('[data-revoke]').forEach((button) => {
    button.addEventListener('click', async () => {
      const ok = await confirmDialog(t('api.revoke'), t('api.revoke.confirm'));
      if (!ok) return;
      try {
        await revokeApiKey(button.dataset.revoke);
        await loadKeys(root);
        toast(t('common.saved'), 'success');
      } catch {
        toast(t('common.error'), 'error');
      }
    });
  });
}

function drawCode(root, key) {
  const code = root.querySelector('[data-code]');
  if (!code) return;
  const site = location.origin;
  const shownKey = key || 'z90_YOUR_API_KEY';
  code.textContent = snippet(active, site, shownKey);
}

function snippet(lang, site, key) {
  const loginUrl = `${site}/sso?key=${key}`;
  switch (lang) {
    case 'python':
      return `# Zenon SSO — verify the signed token your user returns
import base64, hashlib, hmac, json, urllib.parse

API_KEY = "${key}"
LOGIN_URL = "${loginUrl}&redirect=https://your-app.com/zenon-callback"

def verify(zenon_token: str):
    payload_b64, signature = zenon_token.split(".")
    expected = hmac.new(API_KEY.encode(), payload_b64.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature):
        raise ValueError("invalid zenon signature")
    payload = json.loads(base64.urlsafe_b64decode(payload_b64 + "=="))
    return payload  # {uid, username, name, iat}

# 1) send the user to LOGIN_URL
# 2) read ?zenon_token= on your callback and call verify()`;
    case 'php':
      return `<?php
// Zenon SSO — verify the signed token
$apiKey  = '${key}';
$login   = '${loginUrl}&redirect=' . urlencode('https://your-app.com/zenon-callback');

function zenon_verify(string $token, string $apiKey): array {
    [$payloadB64, $signature] = explode('.', $token);
    $expected = hash_hmac('sha256', $payloadB64, $apiKey);
    if (!hash_equals($expected, $signature)) {
        throw new Exception('invalid zenon signature');
    }
    return json_decode(base64_decode(strtr($payloadB64, '-_', '+/')), true);
}
// header('Location: ' . $login);`;
    case 'java':
      return `// Zenon SSO — verify the signed token
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

String API_KEY = "${key}";
String LOGIN_URL = "${loginUrl}&redirect=https://your-app.com/zenon-callback";

boolean verify(String token) throws Exception {
    String[] parts = token.split("\\\\.");
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(API_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    byte[] raw = mac.doFinal(parts[0].getBytes(StandardCharsets.UTF_8));
    StringBuilder hex = new StringBuilder();
    for (byte b : raw) hex.append(String.format("%02x", b));
    return hex.toString().equals(parts[1]);
}`;
    case 'csharp':
      return `// Zenon SSO — verify the signed token
using System.Security.Cryptography;
using System.Text;

var apiKey = "${key}";
var loginUrl = "${loginUrl}&redirect=https://your-app.com/zenon-callback";

bool Verify(string token) {
    var parts = token.Split('.');
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(apiKey));
    var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(parts[0]));
    return Convert.ToHexString(hash).ToLowerInvariant() == parts[1];
}`;
    case 'cpp':
      return `// Zenon SSO — verify the signed token (OpenSSL)
#include <openssl/hmac.h>
#include <string>

const std::string API_KEY = "${key}";
const std::string LOGIN_URL = "${loginUrl}&redirect=https://your-app.com/zenon-callback";

std::string hmacHex(const std::string& data) {
  unsigned char out[EVP_MAX_MD_SIZE];
  unsigned int len = 0;
  HMAC(EVP_sha256(), API_KEY.data(), (int)API_KEY.size(),
       (const unsigned char*)data.data(), data.size(), out, &len);
  static const char* hex = "0123456789abcdef";
  std::string result;
  for (unsigned int i = 0; i < len; ++i) {
    result += hex[out[i] >> 4];
    result += hex[out[i] & 0x0f];
  }
  return result;
}`;
    case 'go':
      return `// Zenon SSO — verify the signed token
package main

import (
  "crypto/hmac"
  "crypto/sha256"
  "encoding/hex"
  "strings"
)

const apiKey = "${key}"
const loginURL = "${loginUrl}&redirect=https://your-app.com/zenon-callback"

func verify(token string) bool {
  parts := strings.Split(token, ".")
  if len(parts) != 2 {
    return false
  }
  mac := hmac.New(sha256.New, []byte(apiKey))
  mac.Write([]byte(parts[0]))
  return hmac.Equal([]byte(hex.EncodeToString(mac.Sum(nil))), []byte(parts[1]))
}`;
    case 'ruby':
      return `# Zenon SSO — verify the signed token
require 'openssl'
require 'base64'
require 'json'

API_KEY   = "${key}"
LOGIN_URL = "${loginUrl}&redirect=https://your-app.com/zenon-callback"

def zenon_verify(token)
  payload_b64, signature = token.split('.')
  expected = OpenSSL::HMAC.hexdigest('SHA256', API_KEY, payload_b64)
  raise 'invalid zenon signature' unless OpenSSL.secure_compare(expected, signature)
  JSON.parse(Base64.urlsafe_decode64(payload_b64))
end`;
    case 'swift':
      return `// Zenon SSO — verify the signed token
import Foundation
import CryptoKit

let apiKey = "${key}"
let loginURL = "${loginUrl}&redirect=https://your-app.com/zenon-callback"

func verify(_ token: String) -> Bool {
    let parts = token.split(separator: ".")
    guard parts.count == 2 else { return false }
    let key = SymmetricKey(data: Data(apiKey.utf8))
    let mac = HMAC<SHA256>.authenticationCode(for: Data(parts[0].utf8), using: key)
    let hex = mac.map { String(format: "%02x", $0) }.joined()
    return hex == parts[1]
}`;
    default:
      return `// Zenon SSO — verify the signed token
const API_KEY = "${key}";
const LOGIN_URL = "${loginUrl}&redirect=" + encodeURIComponent("https://your-app.com/zenon-callback");

export async function verifyZenonToken(token) {
  const [payloadB64, signature] = token.split(".");
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(API_KEY),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (hex !== signature) throw new Error("invalid zenon signature");
  return JSON.parse(atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/")));
}

// 1) redirect the browser to LOGIN_URL
// 2) on your callback read ?zenon_token= and await verifyZenonToken(token)`;
  }
}
