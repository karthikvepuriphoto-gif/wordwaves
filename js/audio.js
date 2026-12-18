// Sound for WordWaves: device voices, bundled clips (Telugu), grown-up recordings, and little sound effects.
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voices = [];
let voicesReady = null;

export function loadVoices() {
  if (!synth) return Promise.resolve([]);
  if (voicesReady) return voicesReady;
  voicesReady = new Promise(resolve => {
    const grab = () => { voices = synth.getVoices() || []; return voices.length; };
    if (grab()) return resolve(voices);
    const t = setTimeout(() => { grab(); resolve(voices); }, 1500);
    synth.addEventListener?.('voiceschanged', () => { if (grab()) { clearTimeout(t); resolve(voices); } });
  });
  return voicesReady;
}

const tag = v => (v.lang || '').replace('_', '-').toLowerCase();
export function voicesFor(lang) {
  const want = [lang.speechLang, ...(lang.speechAlt || [])].map(x => x.toLowerCase());
  const out = [];
  for (const w of want) for (const v of voices) {
    if (out.includes(v)) continue;
    if (tag(v) === w || (w.length === 2 && tag(v).startsWith(w + '-')) || (w.length > 2 && tag(v).startsWith(w))) out.push(v);
  }
  return out;
}
function bestVoice(lang) {
  const list = voicesFor(lang);
  if (!list.length) return null;
  // Prefer higher quality voices when the device has them.
  return list.find(v => /premium|enhanced|natural|neural/i.test(v.name)) || list.find(v => v.localService) || list[0];
}

export const clipKey = (key) => key; // item ids are file names
export const letterKey = (ch) => 'L_' + [...ch].map(c => c.codePointAt(0).toString(16)).join('-');

// ---------- recordings (stored on this device in IndexedDB) ----------
const DB = 'wordwaves-audio';
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no indexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
const recCache = new Map(); // "code:key" -> object URL or null
export async function listRecordings(code) {
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const req = d.transaction('rec').objectStore('rec').getAllKeys();
      req.onsuccess = () => res(req.result.filter(k => k.startsWith(code + ':')).map(k => k.slice(code.length + 1)));
      req.onerror = () => rej(req.error);
    });
  } catch { return []; }
}
export async function getRecording(code, key) {
  const k = `${code}:${key}`;
  if (recCache.has(k)) return recCache.get(k);
  try {
    const d = await db();
    const blob = await new Promise((res, rej) => { const r = d.transaction('rec').objectStore('rec').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const url = blob ? URL.createObjectURL(blob) : null;
    recCache.set(k, url); return url;
  } catch { recCache.set(k, null); return null; }
}
function rememberRecordings(code, keys) {
  recordedCodes[code] = keys.length;
  recordedKeys.set(code, new Set(keys));
}
export async function saveRecording(code, key, blob) {
  const d = await db();
  await new Promise((res, rej) => { const t = d.transaction('rec', 'readwrite'); t.objectStore('rec').put(blob, `${code}:${key}`); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const cacheKey = `${code}:${key}`;
  const old = recCache.get(cacheKey); if (old) URL.revokeObjectURL(old);
  // Keep the new clip in memory so the next tap can play it immediately.
  recCache.set(cacheKey, URL.createObjectURL(blob));
  const set = new Set(recordedKeys.get(code) || []);
  set.add(key);
  recordedKeys.set(code, set);
  recordedCodes[code] = set.size;
}
export async function deleteRecording(code, key) {
  const d = await db();
  await new Promise((res, rej) => { const t = d.transaction('rec', 'readwrite'); t.objectStore('rec').delete(`${code}:${key}`); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const cacheKey = `${code}:${key}`;
  const old = recCache.get(cacheKey); if (old) URL.revokeObjectURL(old);
  recCache.set(cacheKey, null);
  const set = new Set(recordedKeys.get(code) || []);
  set.delete(key);
  recordedKeys.set(code, set);
  recordedCodes[code] = set.size;
}
let recordedCodes = {};
const recordedKeys = new Map(); // code -> Set of keys a grown-up recorded on this device
export async function refreshRecordedCounts(codes) {
  for (const c of codes) {
    try {
      const keys = await listRecordings(c);
      rememberRecordings(c, keys);
      await Promise.all(keys.map(k => getRecording(c, k)));
    } catch {
      rememberRecordings(c, []);
    }
  }
  return recordedCodes;
}

let recorder = null, chunks = [];
export function canRecord() { return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia; }
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t));
  recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  chunks = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.start();
}
export function stopRecording() {
  return new Promise(res => {
    if (!recorder) return res(null);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/mp4' });
      recorder.stream.getTracks().forEach(t => t.stop());
      recorder = null; res(blob);
    };
    recorder.stop();
  });
}

// ---------- playing ----------
// One audio element, reused. iPad Safari only allows sound that starts in a tap,
// and it will play later clips on that same element. A brand-new Audio() for
// every word is what makes the second tap go silent.
let currentAudio = null;
let playGen = 0;
let cancelPlay = null;
const SILENT_MP3 = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAADAAADQgB/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f3+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7////////////////////////////////////////////8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAKjAAAAAAAAA0JZGH7JAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAA8AAAaQAAAAgAAA0gAAABExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+1LEXYPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsShg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';

function media() {
  // Rebuild if the page's Audio constructor changed (tests boot a fresh window).
  if (currentAudio && (typeof Audio === 'undefined' || currentAudio instanceof Audio)) return currentAudio;
  currentAudio = null;
  const a = new Audio();
  a.preload = 'auto';
  a.playsInline = true;
  try { a.setAttribute('playsinline', ''); a.setAttribute('webkit-playsinline', ''); } catch {}
  try {
    if (typeof document !== 'undefined' && document.body) {
      a.setAttribute('aria-hidden', 'true');
      a.style.display = 'none';
      document.body.appendChild(a);
    }
  } catch {}
  currentAudio = a;
  return a;
}

// Clip URL follows the script file, so it stays under /wordwaves/ on GitHub Pages
// whether or not the page address has a trailing slash.
export function clipUrl(code, key) {
  return new URL(`../audio/${code}/${key}.mp3`, import.meta.url).href;
}

function primeMedia() {
  if (typeof Audio === 'undefined') return;
  const a = media();
  if (a._wwPrimed) return;
  a._wwPrimed = true;
  const gen = playGen;
  try { a.src = SILENT_MP3; } catch {}
  let p;
  try { p = a.play(); } catch { return; }
  const finish = () => { if (gen !== playGen) return; try { a.pause(); } catch {} };
  if (p && p.then) p.then(finish, finish);
}

function playUrl(url, slow) {
  return new Promise(res => {
    try { synth?.cancel(); } catch {}
    if (cancelPlay) cancelPlay();
    playGen++;
    const a = media();
    const rate = slow ? 0.7 : 1;
    let settled = false;
    const done = ok => {
      if (settled) return;
      settled = true;
      if (cancelPlay === finish) cancelPlay = null;
      res(ok);
    };
    const finish = () => done(false);
    cancelPlay = finish;
    a.onended = () => done(true);
    a.onerror = () => done(false);
    const apply = () => {
      try { a.playbackRate = rate; a.preservesPitch = true; a.webkitPreservesPitch = true; } catch {}
    };
    a.onloadedmetadata = apply;
    a.onplaying = apply;
    try { a.pause(); } catch {}
    if (a.src !== url) a.src = url;
    else { try { a.currentTime = 0; } catch {} }
    apply();
    let p;
    try { p = a.play(); } catch { done(false); return; }
    if (p && p.catch) p.catch(() => done(false));
  });
}
export function stopAll() {
  try { synth?.cancel(); } catch {}
  if (cancelPlay) cancelPlay();
  if (currentAudio) { try { currentAudio.pause(); } catch {} }
}
function speakWith(voice, text, langTag, slow) {
  return new Promise(res => {
    if (!synth) return res(false);
    stopAll();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || langTag;
    u.rate = slow ? 0.55 : 0.85;
    u.onend = () => res(true); u.onerror = () => res(false);
    synth.speak(u);
    // iOS sometimes needs a nudge
    setTimeout(() => { if (synth.paused) synth.resume(); }, 50);
  });
}

/**
 * How this language can speak on this device. 'device' | 'robot' | 'none'
 * pref: user setting 'auto' | 'robot'. 'robot' is the saved name for the built-in clips.
 */
export function voiceSource(lang, pref = 'auto') {
  const dev = bestVoice(lang);
  if (pref === 'robot' && lang.bundledAudio) return 'robot';
  if (dev && pref !== 'robot') return 'device';
  if (lang.bundledAudio) return 'robot';
  return 'none';
}
export function hasAudio(lang, pref) {
  return voiceSource(lang, pref) !== 'none' || (recordedCodes[lang.code] || 0) > 0;
}

/** Play an item or letter. ref = { key, text } */
// A grown-up's recording wins. Otherwise play straight away, inside the tap.
// Waiting on IndexedDB first is what makes iPad Safari drop the sound.
export function say(lang, ref, { slow = false, pref = 'auto' } = {}) {
  const cacheKey = `${lang.code}:${ref.key}`;
  const keys = recordedKeys.get(lang.code);
  if (keys && keys.has(ref.key)) {
    const cached = recCache.get(cacheKey);
    if (cached) return playUrl(cached, slow);
    return getRecording(lang.code, ref.key).then(rec => rec ? playUrl(rec, slow) : playFallback(lang, ref, slow, pref));
  }
  const played = playFallback(lang, ref, slow, pref);
  if (!keys) {
    getRecording(lang.code, ref.key).then(rec => { if (rec) playUrl(rec, slow); }).catch(() => {});
  }
  return played;
}
function playFallback(lang, ref, slow, pref) {
  const src = voiceSource(lang, pref);
  if (src === 'device') return speakWith(bestVoice(lang), ref.text, lang.speechLang, slow);
  if (src === 'robot') return playUrl(clipUrl(lang.code, ref.key), slow);
  return Promise.resolve(false);
}
// Speak English (for prompts) with the device's English voice.
export function sayEnglish(text) {
  const v = voices.find(x => tag(x) === 'en-us') || voices.find(x => tag(x).startsWith('en'));
  return speakWith(v, text, 'en-US', false);
}

// ---------- speech recognition ----------
export function canListen() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}
export function listen(langTag, timeoutMs = 7000) {
  return new Promise((res, rej) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return rej(new Error('not-supported'));
    const r = new R();
    r.lang = langTag; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let done = false;
    const finish = (fn, v) => { if (done) return; done = true; clearTimeout(t); try { r.abort(); } catch {} fn(v); };
    const t = setTimeout(() => finish(res, []), timeoutMs);
    r.onresult = e => {
      const alts = [];
      for (const result of e.results) for (const a of result) alts.push(a.transcript);
      finish(res, alts);
    };
    r.onerror = e => finish(rej, new Error(e.error || 'error'));
    r.onend = () => finish(res, []);
    try { r.start(); } catch (e) { finish(rej, e); }
  });
}

// ---------- little sound effects (made with Web Audio, no files) ----------
let ctx = null;
let spoke = false;
export function unlockSfx() {
  // The first tap unlocks the shared clip player and the speech voice on iPad and iPhone.
  primeMedia();
  if (!spoke && synth && typeof SpeechSynthesisUtterance !== 'undefined') {
    spoke = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch {}
  }
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {}
}
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
}
export function sfx(name, on = true) {
  if (!on) return;
  try {
    unlockSfx(); if (!ctx) return;
    if (name === 'right') { tone(659, 0, 0.14, 'triangle'); tone(988, 0.1, 0.25, 'triangle'); }
    else if (name === 'wrong') { tone(220, 0, 0.18, 'sawtooth', 0.08); tone(185, 0.14, 0.28, 'sawtooth', 0.08); }
    else if (name === 'tap') tone(880, 0, 0.05, 'sine', 0.06);
    else if (name === 'pair') tone(784, 0, 0.12, 'triangle', 0.12);
    else if (name === 'done') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16));
    else if (name === 'coin') { tone(1319, 0, 0.08, 'square', 0.05); tone(1760, 0.07, 0.18, 'square', 0.05); }
  } catch {}
}
