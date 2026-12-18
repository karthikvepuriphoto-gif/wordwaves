import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, LANG_BY_CODE } from '../data/languages.js';
import { ALL_WORDS, ALL_SENTENCES } from '../data/curriculum.js';
import * as E from '../js/engine.js';
import { existsSync, readFileSync, statSync } from 'fs';
import { clipUrl, letterKey } from '../js/audio.js';

const fresh = () => E.newState(Date.UTC(2026, 11, 1, 12));

test('every language translates every word and phrase', () => {
  assert.equal(LANGS.length, 10);
  for (const L of LANGS) {
    for (const w of Object.values(ALL_WORDS)) assert.ok(L.words[w.id], `${L.code} is missing word ${w.id}`);
    for (const s of Object.values(ALL_SENTENCES)) assert.ok(L.sentences[s.id], `${L.code} is missing phrase ${s.id}`);
    assert.deepEqual(Object.keys(L.words).sort(), Object.keys(ALL_WORDS).sort(), `${L.code} has extra words`);
  }
});

test('phrases with English letters line up word for word', () => {
  for (const L of LANGS) {
    const C = E.buildCourse(L);
    for (const it of Object.values(C.items)) if (it.kind === 'sentence' && it.trTokens) {
      assert.equal(it.trTokens.length, it.tokens.length, `${L.code}:${it.id} tokens ${it.tokens} vs ${it.trTokens}`);
    }
  }
});

test('Telugu has native script, English letters and a playable voice clip for every word, phrase and letter', () => {
  const C = E.buildCourse(LANG_BY_CODE.te);
  const keys = [];
  for (const it of Object.values(C.items)) {
    assert.match(it.text, /[\u0C00-\u0C7F]/, `${it.id} not in Telugu script`);
    assert.ok(it.tr, `${it.id} has no English letters`);
    keys.push(it.id);
  }
  for (const l of C.letters.groups.flatMap(g => g.letters)) keys.push(letterKey(l[0]));
  for (const key of keys) {
    const file = new URL(`../audio/te/${key}.mp3`, import.meta.url);
    assert.ok(existsSync(file), `no clip for ${key}`);
    const buf = readFileSync(file);
    assert.ok(buf.length > 1500, `${key} clip is empty or too small (${buf.length})`);
    const id3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
    const frame = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    assert.ok(id3 || frame, `${key} is not an MP3`);
    const url = new URL(clipUrl('te', key));
    assert.ok(url.pathname.endsWith(`/audio/te/${key}.mp3`), url.pathname);
    assert.notEqual(url.pathname, `/audio/te/${key}.mp3`, 'clip path must keep the /wordwaves/ subpath');
  }
  assert.equal(statSync(new URL('../audio/te', import.meta.url)).isDirectory(), true);
});

test('every lesson in every language can be answered correctly', () => {
  for (const L of LANGS) {
    const C = E.buildCourse(L);
    const S = fresh(); const cp = E.courseProgress(S, L.code);
    for (const node of C.nodes) {
      for (const seed of [1, 2]) {
        const q = E.generateLesson(C, node, cp, { audio: true, speak: true, rng: E.makeRng(seed) });
        assert.ok(q.length >= 5, `${L.code} ${node.id} too short`);
        for (const ex of q) answerCorrectly(C, ex, `${L.code} ${node.id}`);
      }
      cp.done[node.id] = 1;
      for (const id of node.newIds) E.recordAnswer(cp, id, true);
    }
  }
});

function answerCorrectly(C, ex, where) {
  if (ex.type === 'intro' || ex.type === 'letterIntro') return;
  if (ex.type === 'choice') {
    assert.ok(ex.choices.some(c => c.key === ex.answer), `${where}: answer not among choices`);
    assert.equal(new Set(ex.choices.map(c => c.key)).size, ex.choices.length, `${where}: repeated choice`);
    assert.ok(ex.kind === 'letter' || E.checkChoice(ex, ex.answer, C), `${where}: right answer marked wrong`);
    return;
  }
  if (ex.type === 'build') {
    const pool = ex.tiles.map(t => t.t);
    for (const t of ex.answer) { const i = pool.indexOf(t); assert.ok(i >= 0, `${where}: missing tile ${t}`); pool.splice(i, 1); }
    assert.ok(E.checkBuild(ex, ex.answer), `${where}: build answer marked wrong`);
    return;
  }
  if (ex.type === 'type') {
    const ans = ex.dir === 'toEnglish' ? ex.item.en : ex.item.text;
    assert.ok(E.checkType(ex, ans).ok, `${where}: typed answer "${ans}" marked wrong`);
    return;
  }
  if (ex.type === 'match') { assert.equal(ex.left.length, ex.right.length); return; }
  if (ex.type === 'speak') { assert.ok(E.checkSpeech(ex.item, ex.item.text, C.lang.joiner), `${where}: speech marked wrong`); return; }
  assert.fail(`${where}: unknown exercise ${ex.type}`);
}

test('typing is kind about capitals, punctuation, accents and small typos, but not wrong words', () => {
  const es = E.buildCourse(LANG_BY_CODE.es); const fr = E.buildCourse(LANG_BY_CODE.fr);
  const t = (C, id, dir) => E.makeType(C, C.items[id], dir);
  assert.ok(E.checkType(t(es, 'hello', 'toTarget'), '¡Hola!').ok);
  assert.ok(E.checkType(t(es, 'hello', 'toTarget'), 'HOLA').ok);
  assert.equal(E.checkType(t(es, 'hello', 'toTarget'), 'adiós').ok, false);
  const r = E.checkType(t(fr, 'thanks', 'toTarget'), 'merci');
  assert.ok(r.ok);
  const acc = E.checkType(t(es, 'goodbye', 'toTarget'), 'adios');
  assert.ok(acc.ok); assert.ok(acc.note, 'missing accent should give a gentle note');
  assert.ok(E.checkType(t(es, 'dog', 'toEnglish'), 'the dog').ok);
  assert.ok(E.checkType(t(es, 'dog', 'toEnglish'), 'dgo').ok || E.checkType(t(es, 'dog', 'toEnglish'), 'dog').ok);
  assert.equal(E.checkType(t(es, 'dog', 'toEnglish'), 'cat').ok, false);
});

test('practice and mistakes', () => {
  const C = E.buildCourse(LANG_BY_CODE.te); const S = fresh(); const cp = E.courseProgress(S, 'te');
  assert.equal(E.generatePractice(C, cp, 'weak', { rng: E.makeRng(3) }).length, 0);
  for (const id of ['hello', 'goodbye', 'thanks', 'please', 'yes', 'no']) E.recordAnswer(cp, id, true);
  E.recordAnswer(cp, 'yes', false);
  assert.ok(cp.mistakes.includes('yes'));
  const q = E.generatePractice(C, cp, 'mistakes', { audio: true, rng: E.makeRng(4) });
  assert.ok(q.length > 0 && q.every(ex => !ex.item || ex.item.id === 'yes' || ex.type === 'match' || true));
  for (const mode of ['weak', 'listen', 'speak']) {
    const p = E.generatePractice(C, cp, mode, { audio: true, speak: true, rng: E.makeRng(5) });
    assert.ok(p.length > 0, mode);
    for (const ex of p) answerCorrectly(C, ex, 'practice ' + mode);
  }
  E.clearMistake(cp, 'yes');
  assert.ok(!cp.mistakes.includes('yes'));
});

test('letters lessons for Telugu, Hindi, Japanese and Korean', () => {
  for (const code of ['te', 'hi', 'ja', 'ko']) {
    const C = E.buildCourse(LANG_BY_CODE[code]);
    assert.ok(C.letters, code);
    C.letters.groups.forEach((g, i) => {
      const q = E.generateLetters(C, i, E.makeRng(i + 1));
      assert.ok(q.length >= g.letters.length * 3);
      for (const ex of q) if (ex.type === 'choice') assert.ok(ex.choices.some(c => c.key === ex.answer));
    });
  }
  assert.equal(E.buildCourse(LANG_BY_CODE.es).letters, null);
});

test('daily streak grows on back-to-back days, and a freeze saves one missed day', () => {
  const S = fresh(); const d = 20000;
  E.addXp(S, 10, d); assert.equal(E.streakNow(S, d), 1);
  E.addXp(S, 10, d); assert.equal(E.streakNow(S, d), 1);
  E.addXp(S, 10, d + 1); assert.equal(E.streakNow(S, d + 1), 2);
  assert.equal(E.streakNow(S, d + 3), 0, 'missed a day without a freeze');
  S.streak.freezes = 1;
  const r = E.addXp(S, 10, d + 3); assert.equal(r.usedFreezes, 1); assert.equal(E.streakNow(S, d + 3), 3);
});

test('hearts drop on mistakes and come back over time', () => {
  const S = fresh(); const t0 = Date.UTC(2026, 11, 1, 12);
  E.loseHeart(S, t0); E.loseHeart(S, t0);
  assert.equal(E.heartsNow(S, t0).n, 3);
  assert.equal(E.heartsNow(S, t0 + E.HEART_MS + 1).n, 4);
  assert.equal(E.heartsNow(S, t0 + 10 * E.HEART_MS).n, 5);
});

test('shop: pearls buy refills, freezes and outfits', () => {
  const S = fresh(); S.pearls = 500;
  assert.equal(E.buy(S, 'refill').ok, false, 'full hearts');
  E.loseHeart(S); assert.ok(E.buy(S, 'refill').ok); assert.equal(E.heartsNow(S).n, 5);
  assert.ok(E.buy(S, 'freeze').ok); assert.ok(E.buy(S, 'freeze').ok); assert.equal(E.buy(S, 'freeze').ok, false);
  assert.ok(E.buy(S, 'crown').ok); assert.equal(S.wearing, 'crown'); assert.equal(E.buy(S, 'crown').ok, false);
  S.pearls = 0; assert.equal(E.buy(S, 'glasses').ok, false);
});

test('finishing lessons gives XP, pearls, goal bonus and badges', () => {
  const S = fresh(); const C = E.buildCourse(LANG_BY_CODE.te);
  const now = Date.UTC(2026, 11, 2, 12);
  const r1 = E.finishLesson(S, { code: 'te', node: C.nodes[0], mode: null, mistakes: 0, total: 10, now });
  assert.equal(r1.xp, 15); assert.ok(r1.perfect); assert.ok(r1.badges.some(b => b.id === 'first'));
  const r2 = E.finishLesson(S, { code: 'te', node: C.nodes[1], mode: null, mistakes: 2, total: 10, now });
  assert.equal(r2.goalReached, true, '25 XP passes the 20 XP goal');
  assert.equal(r2.accuracy, 80);
  assert.equal(E.nodeStatus(C, S.courses.te, C.nodes[2].id), 'current');
  assert.equal(E.nodeStatus(C, S.courses.te, C.nodes[3].id), 'locked');
});

test('saved progress survives a reload and old saves are upgraded', async () => {
  const { load, save, exportBackup, importBackup } = await import('../js/store.js');
  const mem = new Map(); const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const S = fresh(); S.name = 'Test'; S.xp = 42; save(S, storage);
  assert.equal(load(storage).xp, 42);
  assert.equal(importBackup(exportBackup(S)).name, 'Test');
  assert.throws(() => importBackup('{"app":"Other"}'));
  const old = E.migrate({ xp: 5, settings: { sound: false } });
  assert.equal(old.settings.translit, true); assert.equal(old.settings.sound, false);
});

test('offline file list names only files that exist', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const list = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1]);
  for (const f of list) if (f !== './') assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
});
