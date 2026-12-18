// WordWaves engine: builds courses, makes lessons, grades answers, tracks XP, streaks and word strength.
// No DOM here, so it can be tested in Node.
import { UNITS } from '../data/curriculum.js';
import { LETTERS } from '../data/letters.js';

// ---------- small helpers ----------
export function makeRng(seed = Date.now()) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

export function dayNum(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}

const PUNCT_EDGE = /^[\s¿¡"'“”‘’«»(（「『]+|[\s.,!?;:。、！？"“”’»)）」』…]+$/g;
export function cleanToken(tok) { return tok.replace(PUNCT_EDGE, ''); }

export function stripAccents(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); }

export function norm(s) {
  return (s || '').toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:¿¡"“”«»。、！？…()]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

// ---------- course building ----------
function entry(raw) {
  if (raw == null) return null;
  if (typeof raw === 'string') return { text: raw, tr: null, note: null };
  return { text: raw[0], tr: raw[1] || null, note: raw[2] || null };
}

export function splitSentence(text, tr, joiner) {
  const rawToks = text.split(/\s+/).filter(Boolean);
  const rawTr = tr ? tr.split(/\s+/).filter(Boolean) : null;
  const tokens = [], trTokens = [];
  rawToks.forEach((t, i) => {
    const c = cleanToken(t);
    if (!c) return;
    tokens.push(c);
    if (rawTr) trTokens.push(cleanToken(rawTr[i] || ''));
  });
  return { tokens, trTokens: rawTr ? trTokens : null, aligned: !rawTr || rawTr.length === rawToks.length };
}

export function displayText(text, joiner) {
  if (joiner === '') return text.replace(/\s+/g, '');
  return text;
}

export function englishTokens(en) {
  return en.split(/\s+/).map(cleanToken).filter(Boolean);
}

const courseCache = new Map();
export function buildCourse(lang) {
  if (courseCache.has(lang.code)) return courseCache.get(lang.code);
  const items = {};
  const units = UNITS.map((u, ui) => {
    const words = [], sentences = [];
    for (const w of u.words) {
      const e = entry(lang.words[w.id]);
      if (!e) continue;
      const it = { ...w, kind: 'word', unit: u.id, unitIndex: ui, ...e, display: e.text };
      items[w.id] = it; words.push(it);
    }
    for (const s of u.sentences) {
      const e = entry(lang.sentences?.[s.id]);
      if (!e) continue;
      const sp = splitSentence(e.text, e.tr, lang.joiner);
      const it = {
        ...s, kind: 'sentence', unit: u.id, unitIndex: ui, ...e, display: displayText(e.text, lang.joiner),
        trDisplay: e.tr, tokens: sp.tokens, trTokens: sp.trTokens, aligned: sp.aligned,
        enTokens: englishTokens(s.en), emoji: '💬', pic: false, alt: [],
      };
      items[s.id] = it; sentences.push(it);
    }
    // Lesson nodes: new words in small groups, then phrases, then a unit test.
    const nodes = [];
    const groups = chunk(words, words.length <= 8 ? 4 : 4);
    groups.forEach((g, gi) => nodes.push({ id: `${u.id}-w${gi + 1}`, unit: u.id, type: 'words', newIds: g.map(x => x.id), title: `New words ${gi + 1}` }));
    if (sentences.length) nodes.push({ id: `${u.id}-s`, unit: u.id, type: 'sentences', newIds: sentences.map(x => x.id), title: 'Phrases' });
    nodes.push({ id: `${u.id}-t`, unit: u.id, type: 'test', newIds: [], title: 'Unit challenge' });
    return { ...u, index: ui, words, sentences, nodes };
  }).filter(u => u.words.length);
  const nodes = units.flatMap(u => u.nodes);
  const course = { lang, units, items, nodes, letters: LETTERS[lang.code] || null };
  courseCache.set(lang.code, course);
  return course;
}

function chunk(arr, size) {
  // Split into groups of about `size`, avoiding a last group of 1 or 2.
  const n = Math.max(1, Math.round(arr.length / size));
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr.slice(Math.round(i * arr.length / n), Math.round((i + 1) * arr.length / n)));
  return out.filter(g => g.length);
}

// ---------- progress helpers ----------
export function courseProgress(state, code) {
  if (!state.courses[code]) state.courses[code] = { done: {}, words: {}, xp: 0, mistakes: [] };
  return state.courses[code];
}

export function nodeStatus(course, cp, nodeId) {
  const idx = course.nodes.findIndex(n => n.id === nodeId);
  if (cp.done[nodeId]) return 'done';
  const firstOpen = course.nodes.findIndex(n => !cp.done[n.id]);
  if (idx === firstOpen) return 'current';
  return idx < firstOpen ? 'done' : 'locked';
}

export function currentNode(course, cp) {
  return course.nodes.find(n => !cp.done[n.id]) || null;
}

export function learnedIds(course, cp) {
  return Object.keys(cp.words).filter(id => course.items[id]);
}

// Word strength 0..5 fades with time: strong words fade slower.
export function strength(ws, today = dayNum()) {
  if (!ws) return 0;
  const days = Math.max(0, today - (ws.last ?? today));
  const halfLife = Math.pow(2, ws.s); // 1,2,4,8,16,32 days
  return Math.max(0, Math.min(5, ws.s - Math.floor(days / halfLife)));
}

export function recordAnswer(cp, itemId, correct, today = dayNum()) {
  if (!itemId) return;
  const ws = cp.words[itemId] || (cp.words[itemId] = { s: 0, seen: 0, wrong: 0, last: today });
  ws.seen++;
  if (correct) ws.s = Math.min(5, strength(ws, today) + 1);
  else {
    ws.wrong++; ws.s = Math.max(0, strength(ws, today) - 1);
    cp.mistakes = [itemId, ...(cp.mistakes || []).filter(x => x !== itemId)].slice(0, 40);
  }
  ws.last = today;
}

export function clearMistake(cp, itemId) {
  cp.mistakes = (cp.mistakes || []).filter(x => x !== itemId);
}

// ---------- exercise makers ----------
function distinctItems(pool, item, n, rng, key = 'text') {
  const seen = new Set([item[key], item.en]);
  const seenEn = new Set([item.en]);
  const out = [];
  for (const c of shuffle(pool, rng)) {
    if (c.id === item.id) continue;
    if (seen.has(c[key]) || seenEn.has(c.en)) continue;
    seen.add(c[key]); seenEn.add(c.en); out.push(c);
    if (out.length >= n) break;
  }
  return out;
}

function poolFor(course, item, filter = () => true) {
  const sameUnit = Object.values(course.items).filter(x => x.kind === item.kind && x.unit === item.unit && filter(x));
  if (sameUnit.length >= 4) return sameUnit;
  return Object.values(course.items).filter(x => x.kind === item.kind && filter(x));
}

function choiceFrom(item, others, rng) {
  return shuffle([item, ...others], rng);
}

export function makeChoice(course, item, kind, rng) {
  const L = course.lang;
  if (kind === 'pic') {
    const others = distinctItems(poolFor(course, item, x => x.pic), item, 3, rng, 'emoji');
    return {
      type: 'choice', kind, item, instruction: `Which one is “${item.display}”?`,
      prompt: { text: item.display, tr: item.tr, audio: true }, layout: 'grid',
      choices: choiceFrom(item, others, rng).map(c => ({ key: c.id, emoji: c.emoji, text: c.en, correctText: c.text === item.text })),
      answer: item.id,
    };
  }
  if (kind === 'toTarget') {
    const others = distinctItems(poolFor(course, item), item, 3, rng);
    return {
      type: 'choice', kind, item, instruction: `How do you say “${item.en}”?`,
      prompt: { text: item.en, emoji: item.kind === 'word' ? item.emoji : null },
      choices: choiceFrom(item, others, rng).map(c => ({ key: c.id, text: c.display, tr: c.tr, audio: true })),
      answer: item.id,
    };
  }
  if (kind === 'toEnglish') {
    const others = distinctItems(poolFor(course, item), item, 3, rng);
    return {
      type: 'choice', kind, item, instruction: 'What does this mean?',
      prompt: { text: item.display, tr: item.tr, audio: true },
      choices: choiceFrom(item, others, rng).map(c => ({ key: c.id, text: c.en })),
      answer: item.id,
    };
  }
  if (kind === 'listen') {
    const others = distinctItems(poolFor(course, item), item, 3, rng);
    return {
      type: 'choice', kind, item, instruction: 'Listen. What did you hear?',
      prompt: { listen: true, audio: true },
      choices: choiceFrom(item, others, rng).map(c => ({ key: c.id, text: c.display, tr: c.tr })),
      answer: item.id,
    };
  }
  throw new Error('unknown choice kind ' + kind);
}

export function checkChoice(ex, key, course) {
  if (key === ex.answer) return true;
  // Two words can be written the same way (Hindi कल = tomorrow and yesterday); count that as right too.
  const picked = course.items[key];
  if (!picked) return false;
  if (ex.kind === 'toEnglish' || ex.kind === 'pic') return picked.en === ex.item.en;
  return picked.text === ex.item.text;
}

export function makeMatch(items, rng) {
  const pairs = shuffle(items, rng).slice(0, 5);
  return {
    type: 'match', instruction: 'Tap the matching pairs',
    left: shuffle(pairs.map(p => ({ key: p.id, text: p.display, tr: p.tr })), rng),
    right: shuffle(pairs.map(p => ({ key: p.id, text: p.en })), rng),
    items: pairs,
  };
}

export function makeBuild(course, item, dir, rng) {
  const L = course.lang;
  const sentences = Object.values(course.items).filter(x => x.kind === 'sentence' && x.id !== item.id);
  let answer, tiles, distract = [];
  if (dir === 'toEnglish') {
    answer = item.enTokens;
    const keys = new Set(answer.map(t => t.toLowerCase()));
    for (const s of shuffle(sentences, rng)) for (const t of s.enTokens) {
      if (distract.length >= Math.min(3, Math.max(2, answer.length))) break;
      if (!keys.has(t.toLowerCase())) { keys.add(t.toLowerCase()); distract.push({ t }); }
    }
    tiles = shuffle([...answer.map(t => ({ t })), ...distract], rng);
  } else {
    answer = item.tokens;
    const keys = new Set(answer.map(t => t.toLowerCase()));
    for (const s of shuffle(sentences, rng)) s.tokens.forEach((t, i) => {
      if (distract.length >= Math.min(3, Math.max(2, answer.length))) return;
      if (!keys.has(t.toLowerCase())) { keys.add(t.toLowerCase()); distract.push({ t, tr: s.trTokens?.[i] }); }
    });
    tiles = shuffle([...answer.map((t, i) => ({ t, tr: item.trTokens?.[i] })), ...distract], rng);
  }
  tiles = tiles.map((x, i) => ({ ...x, i }));
  return {
    type: 'build', dir, item, answer,
    joiner: dir === 'toEnglish' ? ' ' : L.joiner,
    instruction: dir === 'listen' ? 'Tap what you hear' : dir === 'toEnglish' ? 'Write this in English' : `Write this in ${L.name}`,
    prompt: dir === 'toEnglish' ? { text: item.display, tr: item.tr, audio: true }
      : dir === 'listen' ? { listen: true, audio: true } : { text: item.en },
    tiles,
  };
}

export function checkBuild(ex, chosenTokens) {
  const a = chosenTokens.map(t => norm(t)).join(' ');
  const b = ex.answer.map(t => norm(t)).join(' ');
  return a === b;
}

const ARTICLES = /^(el|la|los|las|un|una|le|les|l'|un|une|der|die|das|ein|eine|il|lo|gli|i|o|a|os|as|um|uma)\s*/i;
const EN_FILLER = /^(the|a|an|to)\s+/;

export function makeType(course, item, dir) {
  return {
    type: 'type', dir, item,
    instruction: dir === 'toEnglish' ? 'Type this in English' : `Type this in ${course.lang.name}`,
    prompt: dir === 'toEnglish' ? { text: item.display, tr: item.tr, audio: true } : { text: item.en, emoji: item.kind === 'word' ? item.emoji : null },
    accents: dir === 'toTarget' ? (course.lang.accents || []) : [],
  };
}

// Returns { ok, note } where note is a gentle hint (typo, accent, article).
export function checkType(ex, input) {
  const raw = norm(input);
  if (!raw) return { ok: false };
  if (ex.dir === 'toEnglish') {
    const answers = [ex.item.en, ...(ex.item.alt || [])].map(norm);
    const strip = s => s.replace(EN_FILLER, '').replace(/\bi'm\b/g, 'i am').replace(/\blet us\b/g, "let's").replace(/\bit's\b/g, 'it is');
    const r = strip(raw);
    for (const a of answers) {
      const t = strip(a);
      if (r === t) return { ok: true };
      if (t.length >= 4 && levenshtein(r, t) <= (t.length >= 9 ? 2 : 1)) return { ok: true, note: `Watch the spelling: ${ex.item.en}` };
    }
    return { ok: false };
  }
  const target = norm(ex.item.text);
  if (raw === target) return { ok: true };
  if (stripAccents(raw) === stripAccents(target)) return { ok: true, note: `Watch the accents: ${ex.item.text}` };
  const noArt = s => stripAccents(s).replace(ARTICLES, '');
  if (noArt(raw) === noArt(target)) return { ok: true, note: `Remember the little word in front: ${ex.item.text}` };
  if (target.length >= 5 && levenshtein(stripAccents(raw), stripAccents(target)) <= 1) return { ok: true, note: `Watch the spelling: ${ex.item.text}` };
  return { ok: false };
}

export function makeSpeak(item) {
  return { type: 'speak', item, instruction: 'Say this out loud', prompt: { text: item.display, tr: item.tr, audio: true } };
}

// Lenient check for what speech recognition heard.
export function checkSpeech(item, heard, joiner) {
  const clean = s => stripAccents(norm(s)).replace(/\s+/g, joiner === '' ? '' : ' ');
  const a = clean(heard), b = clean(item.text);
  if (!a) return false;
  if (a === b || a.includes(b)) return true;
  const d = levenshtein(a, b);
  return d <= Math.max(1, Math.floor(b.length * 0.35));
}

export function makeIntro(item) {
  return { type: 'intro', item, instruction: item.kind === 'word' ? 'New word' : 'New phrase' };
}

// ---------- lesson generation ----------
export const LESSON_XP = { words: 10, sentences: 10, test: 20, practice: 5, letters: 5 };

function wordExercise(course, item, rng, opts, avoid = []) {
  const kinds = [];
  if (item.kind === 'sentence') {
    if (item.tokens.length >= 2) kinds.push('buildT', 'buildE');
    if (opts.audio && item.tokens.length >= 2) kinds.push('buildL');
    kinds.push('toEnglish');
  } else {
    kinds.push('toTarget', 'toEnglish');
    if (item.pic) kinds.push('pic');
    if (opts.audio) kinds.push('listen');
    kinds.push('typeE');
    if (!course.lang.script) kinds.push('typeT');
  }
  const choices = kinds.filter(k => !avoid.includes(k));
  const k = pick(choices.length ? choices : kinds, rng);
  return exerciseOfKind(course, item, k, rng);
}

function exerciseOfKind(course, item, k, rng) {
  switch (k) {
    case 'buildT': return makeBuild(course, item, 'toTarget', rng);
    case 'buildE': return makeBuild(course, item, 'toEnglish', rng);
    case 'buildL': return makeBuild(course, item, 'listen', rng);
    case 'typeE': return makeType(course, item, 'toEnglish');
    case 'typeT': return makeType(course, item, 'toTarget');
    case 'speak': return makeSpeak(item);
    default: return makeChoice(course, item, k, rng);
  }
}

function reviewPool(course, cp, excludeIds, today) {
  return learnedIds(course, cp)
    .filter(id => !excludeIds.includes(id))
    .map(id => course.items[id])
    .sort((a, b) => strength(cp.words[a.id], today) - strength(cp.words[b.id], today));
}

/**
 * opts: { audio: bool (any voice for this language), speak: bool (speaking exercises on), rng, today }
 */
export function generateLesson(course, node, cp, opts = {}) {
  const rng = opts.rng || Math.random;
  const today = opts.today ?? dayNum();
  const items = node.newIds.map(id => course.items[id]);
  const ex = [];
  if (node.type === 'words') {
    const review = reviewPool(course, cp, node.newIds, today).slice(0, 3);
    for (const it of items) {
      ex.push(makeIntro(it));
      ex.push(makeChoice(course, it, it.pic ? 'pic' : 'toEnglish', rng));
    }
    const rest = [];
    for (const it of items) {
      rest.push(makeChoice(course, it, 'toTarget', rng));
      rest.push(opts.audio ? makeChoice(course, it, 'listen', rng) : makeType(course, it, 'toEnglish'));
    }
    const matchSet = [...items, ...review];
    if (matchSet.length >= 4) rest.push(makeMatch(matchSet, rng));
    for (const r of review.slice(0, 2)) rest.push(wordExercise(course, r, rng, opts));
    rest.push(makeType(course, pick(items, rng), course.lang.script ? 'toEnglish' : pick(['toEnglish', 'toTarget'], rng)));
    ex.push(...shuffle(rest, rng));
  } else if (node.type === 'sentences') {
    for (const it of items) {
      ex.push(makeIntro(it));
      ex.push(it.tokens.length >= 2 ? makeBuild(course, it, 'toTarget', rng) : makeChoice(course, it, 'toTarget', rng));
    }
    const rest = [];
    for (const it of items) {
      if (it.tokens.length >= 2) rest.push(makeBuild(course, it, opts.audio && rng() < 0.5 ? 'listen' : 'toEnglish', rng));
      else rest.push(makeChoice(course, it, 'toEnglish', rng));
    }
    if (opts.speak) rest.push(makeSpeak(pick(items, rng)));
    const unitWords = course.units.find(u => u.id === node.unit).words;
    for (const w of shuffle(unitWords, rng).slice(0, 2)) rest.push(wordExercise(course, w, rng, opts));
    ex.push(...shuffle(rest, rng));
  } else if (node.type === 'test') {
    const unit = course.units.find(u => u.id === node.unit);
    const all = shuffle([...unit.words, ...unit.sentences], rng);
    const list = all.slice(0, 11);
    for (const it of list) ex.push(wordExercise(course, it, rng, opts));
    if (unit.words.length >= 5) ex.splice(Math.floor(ex.length / 2), 0, makeMatch(unit.words, rng));
    if (opts.speak && unit.sentences.length) ex.push(makeSpeak(pick(unit.sentences, rng)));
  }
  return ex;
}

// Practice sessions: 'mistakes', 'weak', 'listen', 'speak'.
export function generatePractice(course, cp, mode, opts = {}) {
  const rng = opts.rng || Math.random;
  const today = opts.today ?? dayNum();
  let items;
  if (mode === 'mistakes') items = (cp.mistakes || []).map(id => course.items[id]).filter(Boolean);
  else items = reviewPool(course, cp, [], today);
  items = items.slice(0, mode === 'weak' ? 10 : 12);
  if (!items.length) return [];
  const ex = [];
  if (mode === 'listen') {
    for (const it of shuffle(items, rng).slice(0, 10)) ex.push(it.kind === 'sentence' && it.tokens.length >= 2 ? makeBuild(course, it, 'listen', rng) : makeChoice(course, it, 'listen', rng));
    return ex;
  }
  if (mode === 'speak') {
    for (const it of shuffle(items, rng).slice(0, 8)) ex.push(makeSpeak(it));
    return ex;
  }
  for (const it of items) ex.push(wordExercise(course, it, rng, opts));
  const words = items.filter(x => x.kind === 'word');
  if (words.length >= 4) ex.splice(2, 0, makeMatch(words, rng));
  return ex.slice(0, 12);
}

export function generateLetters(course, groupIndex, rng = Math.random) {
  const L = course.letters;
  if (!L) return [];
  const group = L.groups[groupIndex];
  const pool = L.groups.flatMap(g => g.letters);
  const ex = [];
  const mk = (letter, kind) => {
    const others = shuffle(pool.filter(x => x[0] !== letter[0] && x[1] !== letter[1]), rng).slice(0, 3);
    const opts = shuffle([letter, ...others], rng);
    if (kind === 'sound') return {
      type: 'choice', kind: 'letter', letter, instruction: 'What sound does this letter make?',
      prompt: { text: letter[0], big: true }, layout: 'grid',
      choices: opts.map(o => ({ key: o[0], text: o[1] })), answer: letter[0], speakText: letter[2] || letter[0],
    };
    return {
      type: 'choice', kind: 'letter', letter, instruction: `Which letter says “${letter[1]}”?`,
      prompt: { text: letter[1], audio: true }, layout: 'grid',
      choices: opts.map(o => ({ key: o[0], text: o[0], big: true })), answer: letter[0], speakText: letter[2] || letter[0],
    };
  };
  for (const l of group.letters) ex.push({ type: 'letterIntro', letter: l, instruction: 'New letter', speakText: l[2] || l[0] });
  for (const l of shuffle(group.letters, rng)) ex.push(mk(l, 'sound'));
  for (const l of shuffle(group.letters, rng)) ex.push(mk(l, 'pick'));
  // keep each intro right before its first question
  const intros = ex.filter(e => e.type === 'letterIntro');
  const qs = ex.filter(e => e.type !== 'letterIntro');
  const ordered = [];
  for (const i of intros) { ordered.push(i); }
  return [...ordered, ...shuffle(qs, rng)];
}

// ---------- XP, streak, hearts, pearls ----------
export const MAX_HEARTS = 5;
export const HEART_MS = 30 * 60 * 1000;

export function heartsNow(state, now = Date.now()) {
  const h = state.hearts;
  if (h.n >= MAX_HEARTS) return { n: MAX_HEARTS, nextIn: 0 };
  const gained = Math.floor((now - h.at) / HEART_MS);
  const n = Math.min(MAX_HEARTS, h.n + gained);
  if (n >= MAX_HEARTS) return { n, nextIn: 0 };
  return { n, nextIn: HEART_MS - ((now - h.at) % HEART_MS) };
}
export function setHearts(state, n, now = Date.now()) {
  const cur = heartsNow(state, now);
  const at = cur.n < MAX_HEARTS ? now - (HEART_MS - (cur.nextIn || HEART_MS)) : now;
  state.hearts = { n: Math.max(0, Math.min(MAX_HEARTS, n)), at: n >= MAX_HEARTS ? now : at };
}
export function loseHeart(state, now = Date.now()) {
  const cur = heartsNow(state, now);
  if (cur.n >= MAX_HEARTS) state.hearts = { n: MAX_HEARTS - 1, at: now };
  else setHearts(state, cur.n - 1, now);
  return heartsNow(state, now).n;
}

// Streak shown right now (0 if it was lost).
export function streakNow(state, today = dayNum()) {
  const st = state.streak;
  if (!st.count || st.last == null) return 0;
  const gap = today - st.last;
  if (gap <= 1) return st.count;
  if (gap - 1 <= st.freezes) return st.count; // freezes will cover the missed days
  return 0;
}

// Called when a lesson is finished. Returns info for the celebration screens.
export function addXp(state, xp, today = dayNum()) {
  const before = streakNow(state, today);
  const st = state.streak;
  let extended = false, usedFreezes = 0;
  if (st.last !== today) {
    const gap = st.last == null ? Infinity : today - st.last;
    if (gap === 1) st.count += 1;
    else if (gap !== Infinity && gap - 1 <= st.freezes) { usedFreezes = gap - 1; st.freezes -= usedFreezes; st.count += 1; }
    else st.count = 1;
    st.last = today; extended = true;
    st.best = Math.max(st.best || 0, st.count);
  }
  state.xp += xp;
  state.xpByDay[today] = (state.xpByDay[today] || 0) + xp;
  // keep 60 days of history
  for (const d of Object.keys(state.xpByDay)) if (today - d > 60) delete state.xpByDay[d];
  let goalReached = false;
  if (state.xpByDay[today] >= state.goal && state.goalDay !== today) { state.goalDay = today; goalReached = true; }
  return { extended, streak: st.count, before, usedFreezes, goalReached };
}

export const SHOP = [
  { id: 'refill', name: 'Refill hearts', emoji: '❤️', price: 50, desc: 'Get all 5 hearts back.' },
  { id: 'freeze', name: 'Streak freeze', emoji: '🧊', price: 100, desc: 'Keeps your streak safe if you miss a day. You can hold 2.' },
  { id: 'hat_party', name: 'Party hat for Tiki', emoji: '🥳', price: 60, outfit: true },
  { id: 'hat_pirate', name: 'Pirate hat for Tiki', emoji: '🏴‍☠️', price: 120, outfit: true },
  { id: 'glasses', name: 'Cool sunglasses for Tiki', emoji: '😎', price: 90, outfit: true },
  { id: 'crown', name: 'Golden crown for Tiki', emoji: '👑', price: 250, outfit: true },
  { id: 'scuba', name: 'Scuba mask for Tiki', emoji: '🤿', price: 150, outfit: true },
];

export function buy(state, id, now = Date.now()) {
  const item = SHOP.find(s => s.id === id);
  if (!item) return { ok: false, why: 'Not found' };
  if (state.pearls < item.price) return { ok: false, why: 'Not enough pearls yet' };
  if (id === 'refill') { if (heartsNow(state, now).n >= MAX_HEARTS) return { ok: false, why: 'Your hearts are already full' }; setHearts(state, MAX_HEARTS, now); }
  else if (id === 'freeze') { if (state.streak.freezes >= 2) return { ok: false, why: 'You already have 2 freezes' }; state.streak.freezes++; }
  else if (item.outfit) { if (state.outfits.includes(id)) return { ok: false, why: 'You already have it' }; state.outfits.push(id); state.wearing = id; }
  state.pearls -= item.price;
  return { ok: true };
}

export const BADGES = [
  { id: 'first', name: 'First splash', emoji: '🌊', desc: 'Finish your first lesson', test: s => s.stats.lessons >= 1, pearls: 10 },
  { id: 'ten', name: 'Ten lessons', emoji: '🐚', desc: 'Finish 10 lessons', test: s => s.stats.lessons >= 10, pearls: 20 },
  { id: 'fifty', name: 'Fifty lessons', emoji: '🏝️', desc: 'Finish 50 lessons', test: s => s.stats.lessons >= 50, pearls: 50 },
  { id: 'perfect', name: 'Perfect!', emoji: '💯', desc: 'Finish a lesson with no mistakes', test: s => s.stats.perfect >= 1, pearls: 10 },
  { id: 'perfect10', name: 'Sharp shooter', emoji: '🎯', desc: '10 perfect lessons', test: s => s.stats.perfect >= 10, pearls: 30 },
  { id: 'streak3', name: 'Warming up', emoji: '🔥', desc: 'Reach a 3 day streak', test: s => (s.streak.best || 0) >= 3, pearls: 15 },
  { id: 'streak7', name: 'Week warrior', emoji: '⚡', desc: 'Reach a 7 day streak', test: s => (s.streak.best || 0) >= 7, pearls: 40 },
  { id: 'streak30', name: 'Unstoppable', emoji: '🌟', desc: 'Reach a 30 day streak', test: s => (s.streak.best || 0) >= 30, pearls: 100 },
  { id: 'xp100', name: '100 XP', emoji: '⭐', desc: 'Earn 100 XP', test: s => s.xp >= 100, pearls: 15 },
  { id: 'xp1000', name: '1000 XP', emoji: '🚀', desc: 'Earn 1000 XP', test: s => s.xp >= 1000, pearls: 60 },
  { id: 'words50', name: 'Word collector', emoji: '📚', desc: 'Learn 50 words and phrases', test: s => totalLearned(s) >= 50, pearls: 30 },
  { id: 'unit', name: 'Unit champion', emoji: '🏆', desc: 'Finish a unit challenge', test: s => s.stats.tests >= 1, pearls: 20 },
  { id: 'polyglot', name: 'Explorer', emoji: '🗺️', desc: 'Learn words in 2 languages', test: s => Object.values(s.courses).filter(c => Object.keys(c.words).length >= 4).length >= 2, pearls: 30 },
  { id: 'letters', name: 'Letter learner', emoji: '🔤', desc: 'Finish a letters practice', test: s => s.stats.letters >= 1, pearls: 15 },
  { id: 'telugu', name: 'Telugu star', emoji: '🪔', desc: 'Finish the first Telugu unit', test: s => !!s.courses.te?.done?.['u1-t'], pearls: 30 },
];

export function totalLearned(state) {
  return Object.values(state.courses).reduce((n, c) => n + Object.keys(c.words).length, 0);
}

export function checkBadges(state) {
  const fresh = [];
  for (const b of BADGES) {
    if (state.badges.includes(b.id)) continue;
    if (b.test(state)) { state.badges.push(b.id); state.pearls += b.pearls; fresh.push(b); }
  }
  return fresh;
}

// Finish a lesson: updates progress and returns everything the result screens need.
export function finishLesson(state, { code, node, mode, mistakes, total, now = Date.now() }) {
  const today = dayNum(new Date(now));
  const cp = courseProgress(state, code);
  const kind = mode || node?.type;
  let xp = LESSON_XP[kind] ?? 10;
  const perfect = mistakes === 0;
  if (perfect && kind !== 'practice' && kind !== 'letters') xp += 5;
  let pearls = kind === 'test' ? 15 : 5;
  if (perfect) pearls += 3;
  if (node && !mode) cp.done[node.id] = (cp.done[node.id] || 0) + 1;
  cp.xp += xp;
  state.pearls += pearls;
  state.stats.lessons++;
  if (perfect) state.stats.perfect++;
  if (kind === 'test') state.stats.tests++;
  if (kind === 'letters') state.stats.letters++;
  if (kind === 'practice') setHearts(state, heartsNow(state, now).n + 1, now);
  const streakInfo = addXp(state, xp, today);
  if (streakInfo.goalReached) state.pearls += 10;
  const badges = checkBadges(state);
  return { xp, pearls: pearls + (streakInfo.goalReached ? 10 : 0), perfect, accuracy: total ? Math.round(100 * Math.max(0, total - mistakes) / total) : 100, ...streakInfo, badges };
}

export function newState(now = Date.now()) {
  return {
    v: 1, name: '', created: now, current: null, onboarded: false,
    courses: {}, xp: 0, xpByDay: {}, goal: 20, goalDay: null,
    streak: { count: 0, last: null, freezes: 0, best: 0 },
    pearls: 50, hearts: { n: MAX_HEARTS, at: now },
    badges: [], outfits: [], wearing: null,
    stats: { lessons: 0, perfect: 0, tests: 0, letters: 0 },
    settings: { sound: true, speak: true, hearts: true, translit: true, slowAudio: false, voices: {} },
  };
}

export function migrate(s) {
  const base = newState();
  if (!s || typeof s !== 'object') return base;
  const out = { ...base, ...s };
  out.streak = { ...base.streak, ...(s.streak || {}) };
  out.stats = { ...base.stats, ...(s.stats || {}) };
  out.settings = { ...base.settings, ...(s.settings || {}) };
  out.hearts = { ...base.hearts, ...(s.hearts || {}) };
  for (const c of Object.values(out.courses)) { c.done ||= {}; c.words ||= {}; c.mistakes ||= []; c.xp ||= 0; }
  return out;
}
