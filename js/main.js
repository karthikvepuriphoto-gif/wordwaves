// WordWaves app: screens and taps.
import { LANGS, LANG_BY_CODE } from '../data/languages.js';
import {
  buildCourse, courseProgress, nodeStatus, currentNode, generateLesson, generatePractice, generateLetters,
  checkChoice, checkBuild, checkType, checkSpeech, recordAnswer, clearMistake, finishLesson,
  heartsNow, loseHeart, setHearts, MAX_HEARTS, streakNow, dayNum, strength, SHOP, buy, BADGES,
  totalLearned, learnedIds, makeRng,
} from './engine.js';
import { load, save as saveState, exportBackup, importBackup, askPersist } from './store.js';
import * as A from './audio.js';
import { tiki } from './mascot.js';

export const VERSION = '1.2.0';
let S = load();
const UI = { screen: 'main', tab: 'learn', sheet: null, lesson: null, results: null, ob: { step: 0, name: '', lang: null, goal: 20 }, parent: null, scrollToCurrent: true, toast: null };
let app;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const save = () => saveState(S);
const lang = (code = S.current) => LANG_BY_CODE[code];
const course = (code = S.current) => buildCourse(lang(code));
const cpOf = (code = S.current) => courseProgress(S, code);
const voicePref = code => S.settings.voices?.[code] || 'auto';
const heartsOn = () => S.settings.hearts !== false;
const praise = () => ['Great job!', 'Awesome!', 'You got it!', 'Nice one!', 'Super!', 'Brilliant!', 'Well done!', 'Perfect!'][Math.floor(Math.random() * 8)];
const pearl = '<span class="pearl" aria-hidden="true"></span>';

function playItem(item, slow, code = S.current) {
  if (!item) return;
  A.say(lang(code), { key: item.id, text: item.text }, { slow: slow || S.settings.slowAudio, pref: voicePref(code) });
}
function playLetter(letterText, code = S.current) {
  A.say(lang(code), { key: A.letterKey(letterText[0]), text: letterText[1] }, { pref: voicePref(code) });
}
function audioOk(code = S.current) { return A.hasAudio(lang(code), voicePref(code)); }
function toast(msg) {
  UI.toast = msg; renderToast();
  clearTimeout(toast.t); toast.t = setTimeout(() => { UI.toast = null; renderToast(); }, 2600);
}
function renderToast() {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = UI.toast || ''; el.className = UI.toast ? 'show' : '';
}

// ---------------- top level render ----------------
export function render() {
  if (!S.onboarded) { app.innerHTML = renderOnboarding(); afterRender(); return; }
  let html = '';
  if (UI.screen === 'lesson') html = renderLesson();
  else if (UI.screen === 'result') html = renderResult();
  else if (UI.screen === 'parent') html = renderParent();
  else html = renderMain();
  if (UI.sheet) html += renderSheet();
  app.innerHTML = html;
  afterRender();
}

function afterRender() {
  const input = app.querySelector('[data-autofocus]');
  if (input && !('ontouchstart' in window)) input.focus();
  if (UI.screen === 'main' && UI.tab === 'learn' && UI.scrollToCurrent) {
    UI.scrollToCurrent = false;
    const cur = app.querySelector('.node.current');
    if (cur) cur.scrollIntoView({ block: 'center' });
  }
}

// ---------------- onboarding ----------------
function renderOnboarding() {
  const ob = UI.ob;
  if (ob.step === 0) return `<div class="ob">
    <div class="ob-hero">${tiki('wave', null, 180)}</div>
    <h1>Hi! I'm Tiki.</h1>
    <p class="lead">I'm a sea turtle. I swim all around the world, and I can help you learn new languages!</p>
    <button class="btn primary big" data-act="obNext">Let's go!</button>
  </div>`;
  if (ob.step === 1) return `<div class="ob">
    <div class="ob-mini">${tiki('happy', null, 90)}<div class="bubble">What's your name?</div></div>
    <input class="field" id="obName" maxlength="20" placeholder="Your name" value="${esc(ob.name)}" autocomplete="off" autocapitalize="words" data-autofocus>
    <button class="btn primary big" data-act="obName">Next</button>
  </div>`;
  if (ob.step === 2) return `<div class="ob">
    <div class="ob-mini">${tiki('think', null, 90)}<div class="bubble">What do you want to learn first, ${esc(ob.name || 'friend')}? You can add more later.</div></div>
    <div class="lang-grid">${LANGS.map(l => `<button class="lang-card ${ob.lang === l.code ? 'sel' : ''}" data-act="obLang" data-arg="${l.code}">
      <span class="badge" style="--c:${l.color}">${l.badge}</span><b>${esc(l.name)}</b><small>${esc(l.native)}</small></button>`).join('')}</div>
    <button class="btn primary big" data-act="obNext" ${ob.lang ? '' : 'disabled'}>Next</button>
  </div>`;
  return `<div class="ob">
    <div class="ob-mini">${tiki('cheer', null, 90)}<div class="bubble">How much do you want to learn each day?</div></div>
    <div class="goal-list">${[[10, 'Easy', 'about 1 lesson'], [20, 'Regular', 'about 2 lessons'], [30, 'Serious', 'about 3 lessons'], [50, 'Super', 'about 5 lessons']].map(([g, n, d]) =>
      `<button class="goal ${ob.goal === g ? 'sel' : ''}" data-act="obGoal" data-arg="${g}"><b>${n}</b><span>${g} XP a day · ${d}</span></button>`).join('')}</div>
    <button class="btn primary big" data-act="obDone">Start learning</button>
  </div>`;
}

// ---------------- main (tabs) ----------------
function topBar() {
  const L = lang();
  const h = heartsNow(S);
  return `<header class="top">
    <button class="course-btn" data-act="courses" aria-label="Change language"><span class="badge" style="--c:${L.color}">${L.badge}</span><span class="cname">${esc(L.name)}</span></button>
    <div class="stats">
      <span class="stat ${streakNow(S) && S.streak.last === dayNum() ? 'lit' : ''}" title="Day streak">🔥 ${streakNow(S)}</span>
      <span class="stat" title="Pearls">${pearl} ${S.pearls}</span>
      <button class="stat hearts" data-act="heartsInfo" title="Hearts">❤️ ${heartsOn() ? h.n : '∞'}</button>
    </div>
  </header>`;
}
function tabBar() {
  const tabs = [['learn', '🏝️', 'Learn'], ['practice', '🎯', 'Practice'], ['words', '📖', 'Words'], ['shop', '🛍️', 'Shop'], ['me', '🐢', 'Me']];
  return `<nav class="tabs">${tabs.map(([id, ic, n]) => `<button class="${UI.tab === id ? 'on' : ''}" data-act="tab" data-arg="${id}"><span>${ic}</span><small>${n}</small></button>`).join('')}</nav>`;
}
function renderMain() {
  let body = '';
  if (UI.tab === 'learn') body = renderPath();
  else if (UI.tab === 'practice') body = renderPractice();
  else if (UI.tab === 'words') body = renderWords();
  else if (UI.tab === 'shop') body = renderShop();
  else body = renderMe();
  return `<div class="main">${topBar()}<main class="content tab-${UI.tab}">${body}</main>${tabBar()}</div>`;
}

function goalRing() {
  const today = S.xpByDay[dayNum()] || 0;
  const pct = Math.min(100, Math.round(100 * today / S.goal));
  return `<div class="goal-card"><div class="ring" style="--p:${pct}"><span>${today}</span></div>
    <div><b>Daily goal</b><small>${today} of ${S.goal} XP today${pct >= 100 ? ' · done! 🎉' : ''}</small></div></div>`;
}

function renderPath() {
  const C = course(), cp = cpOf();
  const unlockAll = S.settings.unlockAll;
  const offsets = [0, 46, 70, 46, 0, -46, -70, -46];
  let k = 0;
  return `${goalRing()}<div class="path-wrap">${C.units.map((u, ui) => {
    const doneCount = u.nodes.filter(n => cp.done[n.id]).length;
    const nodes = u.nodes.map((n, ni) => {
      let st = nodeStatus(C, cp, n.id);
      if (unlockAll && st === 'locked') st = 'open';
      const icon = n.type === 'test' ? '🏆' : n.type === 'sentences' ? '💬' : st === 'done' ? '⭐' : '📘';
      const x = offsets[(k++) % offsets.length];
      return `<div class="node-row" style="--x:${x}px">
        ${st === 'current' ? '<div class="start-bubble">START</div>' : ''}
        <button class="node ${st} t-${n.type}" data-act="node" data-arg="${n.id}" aria-label="${esc(n.title)}">${icon}</button>
      </div>`;
    }).join('');
    const mood = doneCount === u.nodes.length ? 'cheer' : ui % 2 ? 'think' : 'happy';
    return `<section class="unit" style="--uc:${u.color}">
      <div class="unit-banner"><div><small>UNIT ${ui + 1} · ${doneCount}/${u.nodes.length}</small><h2>${u.emoji} ${esc(u.title)}</h2></div>
      <button class="guide" data-act="guide" data-arg="${u.id}">📖 Guide</button></div>
      <div class="path">${nodes}<div class="path-tiki ${ui % 2 ? 'left' : 'right'}">${tiki(mood, S.wearing, 96)}</div></div>
    </section>`;
  }).join('')}
  <div class="path-end">${tiki('cheer', S.wearing, 110)}<p>More units are coming. Try another language too!</p></div></div>`;
}

function renderPractice() {
  const C = course(), cp = cpOf();
  const learned = learnedIds(C, cp).length;
  const mistakes = (cp.mistakes || []).filter(id => C.items[id]).length;
  const card = (act, arg, ic, title, desc, ok) => `<button class="pcard" data-act="${act}" data-arg="${arg}" ${ok ? '' : 'disabled'}><span class="pic">${ic}</span><span><b>${title}</b><small>${desc}</small></span></button>`;
  const letters = C.letters;
  return `<h1 class="h">Practice</h1>
    <p class="sub">Practice earns 5 XP and gives you back a heart.</p>
    ${card('practice', 'mistakes', '🩹', 'Fix my mistakes', mistakes ? `${mistakes} word${mistakes > 1 ? 's' : ''} to fix` : 'No mistakes to fix. Nice!', mistakes > 0)}
    ${card('practice', 'weak', '💪', 'Make words stronger', learned ? `Practise the words that are fading` : 'Finish a lesson first', learned >= 4)}
    ${card('practice', 'listen', '🎧', 'Listening', audioOk() ? 'Hear it, then pick it' : 'No voice for this language on this device', learned >= 4 && audioOk())}
    ${card('practice', 'speak', '🎤', 'Speaking', 'Say words and phrases out loud', learned >= 4 && S.settings.speak)}
    ${letters ? `<h2 class="h2">${esc(letters.title)}</h2><div class="letter-groups">${letters.groups.map((g, i) =>
      `<button class="lg" data-act="letters" data-arg="${i}"><b>${esc(g.letters.slice(0, 4).map(l => l[0]).join(' '))}</b><small>${esc(g.name)}</small></button>`).join('')}</div>` : ''}`;
}

function strengthDots(ws) {
  const n = strength(ws);
  return `<span class="dots" title="Word strength">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
}
function renderWords() {
  const C = course(), cp = cpOf(), L = lang();
  const tr = S.settings.translit && L.script;
  const letters = C.letters ? `<details class="letters-box"><summary>🔤 ${esc(C.letters.title)}</summary><p class="sub">${esc(C.letters.tip)}</p>
    ${C.letters.groups.map(g => `<h3>${esc(g.name)}</h3><div class="letter-grid">${g.letters.map(l => `<button class="letter" data-act="sayLetter" data-arg="${esc(l[0])}"><b>${esc(l[0])}</b><small>${esc(l[1])}</small></button>`).join('')}</div>`).join('')}
  </details>` : '';
  return `<h1 class="h">${esc(L.name)} words</h1><p class="sub">${esc(L.about)} Tap a word to hear it.</p>${letters}
  ${C.units.map((u, ui) => `<details class="wunit" ${UI.openUnit === u.id ? 'open' : ''}><summary><span style="color:${u.color}">${u.emoji}</span> Unit ${ui + 1}: ${esc(u.title)}</summary>
    <ul class="wlist">${[...u.words, ...u.sentences].map(it => `<li class="${cp.words[it.id] ? 'learned' : ''}">
      <button class="say" data-act="sayItem" data-arg="${it.id}" aria-label="Play">🔊</button>
      <div class="w"><b>${esc(it.display)}</b>${tr && it.tr ? `<small class="tr">${esc(it.tr)}</small>` : ''}<span class="en">${it.kind === 'word' ? it.emoji + ' ' : ''}${esc(it.en)}</span>${it.note ? `<em>${esc(it.note)}</em>` : ''}</div>
      ${cp.words[it.id] ? strengthDots(cp.words[it.id]) : '<span class="new">new</span>'}
    </li>`).join('')}</ul></details>`).join('')}`;
}

function renderShop() {
  const h = heartsNow(S);
  return `<h1 class="h">Shop</h1><p class="sub">You have ${pearl} <b>${S.pearls}</b> pearls. Earn pearls by finishing lessons and badges.</p>
  <div class="shop">${SHOP.map(it => {
    const owned = it.outfit && S.outfits.includes(it.id);
    const wearing = S.wearing === it.id;
    let right;
    if (owned) right = `<button class="btn small ${wearing ? '' : 'primary'}" data-act="wear" data-arg="${it.id}">${wearing ? 'Take off' : 'Wear'}</button>`;
    else right = `<button class="btn small primary" data-act="buy" data-arg="${it.id}" ${S.pearls >= it.price ? '' : 'disabled'}>${pearl} ${it.price}</button>`;
    let desc = it.desc || 'Dress up Tiki!';
    if (it.id === 'refill') desc = heartsOn() ? `You have ${h.n} of ${MAX_HEARTS}.` : 'Hearts are switched off.';
    if (it.id === 'freeze') desc = `You have ${S.streak.freezes} of 2.`;
    return `<div class="shop-item"><span class="sic">${it.emoji}</span><div><b>${esc(it.name)}</b><small>${esc(desc)}</small></div>${right}</div>`;
  }).join('')}</div>
  <div class="tiki-stage">${tiki('happy', S.wearing, 150)}</div>`;
}

function weekChart() {
  const today = dayNum();
  const days = [];
  for (let i = 6; i >= 0; i--) days.push([today - i, S.xpByDay[today - i] || 0]);
  const max = Math.max(S.goal, ...days.map(d => d[1]));
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `<div class="week">${days.map(([d, xp]) => {
    const date = new Date(d * 86400000);
    return `<div class="col"><div class="barw"><div class="b" style="height:${Math.round(100 * xp / max)}%"></div></div><small>${xp}</small><small>${names[date.getUTCDay()]}</small></div>`;
  }).join('')}</div>`;
}
function renderMe() {
  const courses = Object.keys(S.courses).filter(c => LANG_BY_CODE[c]);
  return `<div class="me-head">${tiki('cheer', S.wearing, 110)}<div><h1 class="h">${esc(S.name || 'Learner')}</h1><small>Learning with Tiki since ${new Date(S.created).toLocaleDateString()}</small></div></div>
  <div class="statgrid">
    <div><b>🔥 ${streakNow(S)}</b><small>day streak</small></div>
    <div><b>🏅 ${S.streak.best || 0}</b><small>best streak</small></div>
    <div><b>⭐ ${S.xp}</b><small>total XP</small></div>
    <div><b>📚 ${totalLearned(S)}</b><small>words and phrases</small></div>
  </div>
  <h2 class="h2">This week</h2>${weekChart()}
  <h2 class="h2">My languages</h2>
  <div class="mylangs">${courses.map(code => {
    const C = course(code), cp = cpOf(code); const done = C.nodes.filter(n => cp.done[n.id]).length;
    return `<button class="mylang" data-act="switch" data-arg="${code}"><span class="badge" style="--c:${lang(code).color}">${lang(code).badge}</span><span><b>${esc(lang(code).name)}</b><small>${done} of ${C.nodes.length} lessons · ${Object.keys(cp.words).length} words</small></span><span class="pbar"><i style="width:${Math.round(100 * done / C.nodes.length)}%"></i></span></button>`;
  }).join('')}<button class="mylang add" data-act="courses">＋ Add a language</button></div>
  <h2 class="h2">Badges</h2>
  <div class="badges">${BADGES.map(b => `<div class="bdg ${S.badges.includes(b.id) ? 'got' : ''}"><span>${b.emoji}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join('')}</div>
  <div class="me-actions"><button class="btn" data-act="settings">⚙️ Settings</button><button class="btn" data-act="parentGate">🔒 Grown-ups</button></div>
  <p class="foot">WordWaves ${VERSION}. Progress is saved on this device.</p>`;
}

// ---------------- sheets (pop-ups) ----------------
function renderSheet() {
  const s = UI.sheet;
  let inner = '';
  if (s.type === 'node') {
    const C = course(), cp = cpOf();
    const n = C.nodes.find(x => x.id === s.id);
    const u = C.units.find(x => x.id === n.unit);
    let st = nodeStatus(C, cp, n.id);
    if (S.settings.unlockAll && st === 'locked') st = 'open';
    const words = n.newIds.map(id => C.items[id]);
    const desc = n.type === 'test' ? 'Show what you learned in this unit. Worth 20 XP!' : n.type === 'sentences' ? 'Put words together into phrases.' : 'Learn: ' + words.map(w => w.en).join(', ');
    inner = `<div class="sheet-head" style="--uc:${u.color}"><small>Unit ${u.index + 1}: ${esc(u.title)}</small><h2>${esc(n.title)}</h2><p>${esc(desc)}</p></div>
      ${st === 'locked' ? '<p class="muted">🔒 Finish the lessons before this one to open it.</p><button class="btn big" data-act="closeSheet">OK</button>'
        : `<button class="btn primary big" data-act="startNode" data-arg="${n.id}">${st === 'done' ? 'Practise again +5 XP' : `Start +${n.type === 'test' ? 20 : 10} XP`}</button>`}`;
  } else if (s.type === 'courses') {
    inner = `<h2>Choose a language</h2><div class="lang-list">${LANGS.map(l => {
      const C = buildCourse(l), cp = S.courses[l.code]; const done = cp ? C.nodes.filter(n => cp.done[n.id]).length : 0;
      return `<button class="lang-row ${S.current === l.code ? 'sel' : ''}" data-act="switch" data-arg="${l.code}"><span class="badge" style="--c:${l.color}">${l.badge}</span><span><b>${esc(l.name)}</b> <small>${esc(l.native)}</small><small class="d">${cp ? `${done} of ${C.nodes.length} lessons` : 'Not started'}</small></span>${S.current === l.code ? '<span class="tick">✓</span>' : ''}</button>`;
    }).join('')}</div>`;
  } else if (s.type === 'guide') {
    const C = course(); const u = C.units.find(x => x.id === s.id); const tr = S.settings.translit && lang().script;
    inner = `<div class="sheet-head" style="--uc:${u.color}"><small>Guide</small><h2>${u.emoji} ${esc(u.title)}</h2></div>
      <ul class="wlist">${[...u.words, ...u.sentences].map(it => `<li><button class="say" data-act="sayItem" data-arg="${it.id}">🔊</button><div class="w"><b>${esc(it.display)}</b>${tr && it.tr ? `<small class="tr">${esc(it.tr)}</small>` : ''}<span class="en">${esc(it.en)}</span>${it.note ? `<em>${esc(it.note)}</em>` : ''}</div></li>`).join('')}</ul>`;
  } else if (s.type === 'hearts') {
    const h = heartsNow(S);
    inner = heartsOn() ? `<h2>❤️ Hearts</h2><p>You have <b>${h.n}</b> of ${MAX_HEARTS} hearts. You lose one for each mistake in a lesson.</p>
      ${h.n < MAX_HEARTS ? `<p class="muted">Next heart in ${Math.ceil(h.nextIn / 60000)} minutes.</p>` : ''}
      <button class="btn primary big" data-act="buy" data-arg="refill" ${S.pearls >= 50 && h.n < MAX_HEARTS ? '' : 'disabled'}>Refill for ${pearl} 50</button>
      <button class="btn big" data-act="practiceForHeart">Practise to earn a heart</button>`
      : `<h2>❤️ Hearts are off</h2><p>A grown-up switched hearts off, so mistakes don't cost anything.</p><button class="btn big" data-act="closeSheet">OK</button>`;
  } else if (s.type === 'outOfHearts') {
    inner = `<div class="center">${tiki('sad', S.wearing, 110)}</div><h2>You ran out of hearts</h2><p>Hearts come back one every 30 minutes. Or:</p>
      <button class="btn primary big" data-act="refillContinue" ${S.pearls >= 50 ? '' : 'disabled'}>Refill for ${pearl} 50</button>
      <button class="btn big" data-act="practiceForHeart">Practise to earn a heart</button>
      <button class="btn big ghost" data-act="quitConfirm">End lesson</button>`;
  } else if (s.type === 'quit') {
    inner = `<div class="center">${tiki('sad', S.wearing, 100)}</div><h2>Stop now?</h2><p>You'll lose the progress in this lesson.</p>
      <button class="btn primary big" data-act="closeSheet">Keep learning</button><button class="btn big ghost" data-act="quitConfirm">End lesson</button>`;
  } else if (s.type === 'settings') {
    const t = (key, label, desc) => `<label class="toggle"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-set="${key}" ${S.settings[key] ? 'checked' : ''}></label>`;
    inner = `<h2>⚙️ Settings</h2>
      ${t('sound', 'Sound effects', 'Dings and chimes')}
      ${t('translit', 'Show English letters', 'Helps you read తెలుగు, தமிழ், മലയാളം, ಕನ್ನಡ, मराठी, हिन्दी, 日本語, 中文 and 한국어')}
      ${t('speak', 'Speaking exercises', 'Uses the microphone')}
      ${t('slowAudio', 'Slow voice', 'Words are said slowly')}
      <h3>Daily goal</h3><div class="seg">${[10, 20, 30, 50].map(g => `<button class="${S.goal === g ? 'on' : ''}" data-act="setGoal" data-arg="${g}">${g} XP</button>`).join('')}</div>
      <button class="btn big" data-act="closeSheet">Done</button>`;
  } else if (s.type === 'gate') {
    inner = `<h2>🔒 For grown-ups</h2><p>What is ${s.a} × ${s.b}?</p><input class="field" id="gateIn" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-autofocus>
      <button class="btn primary big" data-act="gateCheck">Open</button><button class="btn big ghost" data-act="closeSheet">Cancel</button>`;
  } else if (s.type === 'confirmReset') {
    inner = `<h2>Erase all progress?</h2><p>This deletes XP, streak, pearls and every language's progress on this device. Voice recordings stay.</p>
      <button class="btn danger big" data-act="resetAll">Yes, erase everything</button><button class="btn big" data-act="closeSheet">Cancel</button>`;
  } else if (s.type === 'info') {
    inner = `<h2>${esc(s.title)}</h2><p>${esc(s.text)}</p><button class="btn big" data-act="closeSheet">OK</button>`;
  }
  return `<div class="scrim" data-act="closeSheetScrim"><div class="sheet" role="dialog">${inner}</div></div>`;
}

// ---------------- lessons ----------------
function startLesson(queue, meta) {
  if (!queue.length) { toast('Nothing to practise yet. Finish a lesson first!'); return; }
  A.stopAll();
  UI.lesson = { queue, idx: 0, done: 0, mistakes: 0, retried: new Set(), started: Date.now(), ans: freshAns(), checked: false, result: null, code: S.current, ...meta };
  UI.screen = 'lesson'; UI.sheet = null;
  render(); autoPlay();
}
const freshAns = () => ({ pick: null, tiles: [], text: '', mSel: { L: null, R: null }, matched: [], speak: null, attempts: 0 });

function startNode(nodeId) {
  const C = course(); const n = C.nodes.find(x => x.id === nodeId);
  if (heartsOn() && heartsNow(S).n <= 0) { UI.sheet = { type: 'hearts' }; render(); return; }
  const q = generateLesson(C, n, cpOf(), { audio: audioOk(), speak: S.settings.speak });
  startLesson(q, { node: n, mode: null });
}
function startPractice(mode) {
  const C = course();
  const q = generatePractice(C, cpOf(), mode, { audio: audioOk(), speak: S.settings.speak });
  startLesson(q, { node: null, mode: 'practice', practiceMode: mode });
}
function startLetters(i) {
  startLesson(generateLetters(course(), i), { node: null, mode: 'letters' });
}

const curEx = () => UI.lesson.queue[UI.lesson.idx];

function autoPlay() {
  const L = UI.lesson; if (!L) return;
  const ex = curEx(); if (!ex) return;
  if (ex.type === 'intro') playItem(ex.item);
  else if (ex.type === 'letterIntro') playLetter([ex.letter[0], ex.speakText], L.code);
  else if (ex.prompt?.listen || (ex.prompt?.audio && ex.kind !== 'letter') || ex.type === 'speak') playItem(ex.item);
  else if (ex.kind === 'letter' && ex.prompt?.audio) playLetter([ex.letter[0], ex.speakText], L.code);
}

function promptHtml(ex) {
  const p = ex.prompt || {};
  const tr = S.settings.translit && lang(UI.lesson.code).script;
  const slowBtn = `<button class="snd slow" data-act="replay" data-arg="slow" aria-label="Play slowly">🐌</button>`;
  if (p.listen) return `<div class="listen-box"><button class="snd big" data-act="replay" aria-label="Play">🔊</button>${slowBtn}</div>`;
  if (p.big) return `<div class="big-letter">${esc(p.text)}</div>`;
  const audioBtn = p.audio ? `<button class="snd" data-act="replay" aria-label="Play">🔊</button>` : '';
  return `<div class="prompt">${tiki(ex.type === 'speak' ? 'think' : 'happy', S.wearing, 84)}
    <div class="bubble">${audioBtn}<span class="pt">${p.emoji ? `<span class="pe">${p.emoji}</span>` : ''}${esc(p.text)}${p.tr && tr ? `<small class="tr">${esc(p.tr)}</small>` : ''}</span></div></div>`;
}

function renderLesson() {
  const L = UI.lesson, ex = curEx();
  const remaining = L.queue.length - L.idx;
  const pct = Math.round(100 * L.done / (L.done + remaining));
  const h = heartsNow(S);
  const tr = S.settings.translit && lang(L.code).script;
  let body = '', canCheck = false, btnLabel = 'Check';
  const a = L.ans;
  if (ex.type === 'intro') {
    const it = ex.item;
    body = `<div class="intro-card"><div class="ie">${it.kind === 'word' ? it.emoji : '💬'}</div>
      <div class="it">${esc(it.display)}</div>${tr && it.tr ? `<div class="tr">${esc(it.tr)}</div>` : ''}
      <div class="ien">${esc(it.en)}</div>${it.note ? `<div class="note">💡 ${esc(it.note)}</div>` : ''}
      <div class="snds"><button class="snd" data-act="replay">🔊</button><button class="snd slow" data-act="replay" data-arg="slow">🐌</button></div></div>`;
    canCheck = true; btnLabel = 'Got it';
  } else if (ex.type === 'letterIntro') {
    body = `<div class="intro-card"><div class="big-letter">${esc(ex.letter[0])}</div><div class="ien">says “${esc(ex.letter[1])}”</div>
      <div class="snds"><button class="snd" data-act="replay">🔊</button></div></div>`;
    canCheck = true; btnLabel = 'Got it';
  } else if (ex.type === 'choice') {
    body = promptHtml(ex) + `<div class="choices ${ex.layout === 'grid' ? 'grid' : ''} ${ex.kind === 'pic' ? 'pics' : ''}">${ex.choices.map((c, i) => {
      const state = L.checked ? (checkChoiceKey(ex, c.key) ? 'right' : a.pick === i ? 'wrong' : '') : a.pick === i ? 'sel' : '';
      const inner = ex.kind === 'pic' ? `<span class="ce">${c.emoji}</span><small>${esc(c.text)}</small>`
        : `<span class="ct ${c.big ? 'bigc' : ''}">${esc(c.text)}</span>${c.tr && tr ? `<small class="tr">${esc(c.tr)}</small>` : ''}`;
      return `<button class="choice ${state}" data-act="pick" data-arg="${i}" ${L.checked ? 'disabled' : ''}><span class="num">${i + 1}</span>${inner}</button>`;
    }).join('')}</div>`;
    canCheck = a.pick != null;
  } else if (ex.type === 'match') {
    const col = (side, list) => list.map((c, i) => {
      const matched = a.matched.includes(c.key);
      const sel = a.mSel[side] === i;
      return `<button class="mt ${matched ? 'done' : ''} ${sel ? 'sel' : ''} ${a.flash?.includes(side + i) ? 'bad' : ''}" data-act="mpick" data-arg="${side}${i}" ${matched ? 'disabled' : ''}>${esc(c.text)}${side === 'L' && c.tr && tr ? `<small class="tr">${esc(c.tr)}</small>` : ''}</button>`;
    }).join('');
    body = `<div class="match"><div>${col('L', ex.left)}</div><div>${col('R', ex.right)}</div></div>`;
    canCheck = a.matched.length === ex.left.length; btnLabel = 'Continue';
  } else if (ex.type === 'build') {
    const chosen = a.tiles.map(i => ex.tiles[i]);
    const showTr = tr && ex.dir !== 'toEnglish';
    body = promptHtml(ex) + `<div class="answer-line ${ex.joiner === '' ? 'tight' : ''}">${chosen.map((t, k) => `<button class="tile" data-act="untile" data-arg="${k}" ${L.checked ? 'disabled' : ''}>${esc(t.t)}${showTr && t.tr ? `<small class="tr">${esc(t.tr)}</small>` : ''}</button>`).join('')}</div>
      <div class="bank">${ex.tiles.map((t, i) => `<button class="tile ${a.tiles.includes(i) ? 'used' : ''}" data-act="tile" data-arg="${i}" ${a.tiles.includes(i) || L.checked ? 'disabled' : ''}>${esc(t.t)}${showTr && t.tr ? `<small class="tr">${esc(t.tr)}</small>` : ''}</button>`).join('')}</div>`;
    canCheck = a.tiles.length > 0;
  } else if (ex.type === 'type') {
    body = promptHtml(ex) + `<textarea class="field typein" id="typeIn" rows="2" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${ex.dir === 'toEnglish' ? 'Type in English' : 'Type in ' + esc(lang(L.code).name)}" ${L.checked ? 'disabled' : ''} data-autofocus>${esc(a.text)}</textarea>
      ${ex.accents.length ? `<div class="accents">${ex.accents.map(c => `<button data-act="accent" data-arg="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`;
    canCheck = a.text.trim().length > 0;
  } else if (ex.type === 'speak') {
    const micOk = A.canListen() && !UI.noMic;
    body = promptHtml(ex) + `<div class="speak">${micOk
      ? `<button class="mic ${a.speak === 'listening' ? 'on' : ''}" data-act="mic" ${L.checked ? 'disabled' : ''}>🎤<small>${a.speak === 'listening' ? 'Listening…' : 'Tap and speak'}</small></button>
         ${a.speak === 'miss' ? `<p class="muted">Tiki didn't quite catch that. Try again!</p>` : ''}
         ${a.attempts >= 2 ? `<button class="btn small" data-act="saidIt">I said it!</button>` : ''}`
      : `<p class="muted">Listen, then say it out loud.</p><button class="btn primary" data-act="saidIt" ${L.checked ? 'disabled' : ''}>✅ I said it!</button>`}
      <button class="link" data-act="skipSpeak" ${L.checked ? 'disabled' : ''}>Can't talk now</button></div>`;
    canCheck = false; btnLabel = 'Check';
  }
  let foot;
  if (L.checked) {
    const r = L.result;
    foot = `<div class="feedback ${r.correct ? 'good' : 'bad'}">
      <div class="fb-text"><b>${r.correct ? '✅ ' + praise() : '❌ Not quite'}</b>
      ${!r.correct && r.answer ? `<div>Correct answer: <span class="ans">${esc(r.answer)}</span>${r.answerTr && tr ? ` <small class="tr">${esc(r.answerTr)}</small>` : ''}</div>` : ''}
      ${r.meaning ? `<div class="meaning">Meaning: ${esc(r.meaning)}</div>` : ''}
      ${r.note ? `<div class="note">💡 ${esc(r.note)}</div>` : ''}</div>
      ${r.item ? `<button class="snd" data-act="replay">🔊</button>` : ''}
      <button class="btn ${r.correct ? 'primary' : 'danger'} big" data-act="next">Continue</button></div>`;
  } else {
    const showCheck = ex.type !== 'speak';
    foot = `<div class="lesson-foot">${ex.type === 'choice' || ex.type === 'build' || ex.type === 'type' ? `<button class="btn ghost" data-act="skip">Skip</button>` : '<span></span>'}
      ${showCheck ? `<button class="btn primary big" id="checkBtn" data-act="${ex.type === 'intro' || ex.type === 'letterIntro' || ex.type === 'match' ? 'next' : 'check'}" ${canCheck ? '' : 'disabled'}>${btnLabel}</button>` : ''}</div>`;
  }
  return `<div class="lesson">
    <div class="lesson-top"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><div style="width:${pct}%"></div></div>
      <span class="lhearts">❤️ ${heartsOn() && !L.mode ? h.n : '∞'}</span></div>
    <div class="ex"><h2 class="instr">${esc(ex.instruction || '')}</h2>${body}</div>
    ${foot}</div>`;
}

function checkChoiceKey(ex, key) {
  if (ex.kind === 'letter') return key === ex.answer;
  return checkChoice(ex, key, course(UI.lesson.code));
}

function doCheck(forceCorrect = null) {
  const L = UI.lesson, ex = curEx(), a = L.ans;
  if (L.checked) return;
  const C = course(L.code), Lg = lang(L.code);
  let correct = false, note = null, answer = null, answerTr = null, meaning = null;
  if (forceCorrect != null) correct = forceCorrect;
  else if (ex.type === 'choice') {
    if (a.pick == null) return;
    correct = checkChoiceKey(ex, ex.choices[a.pick].key);
    if (ex.kind === 'letter') { const right = ex.choices.find(c => c.key === ex.answer); answer = right.text; }
    else if (ex.kind === 'toEnglish' || ex.kind === 'pic') { answer = ex.kind === 'pic' ? `${ex.item.emoji} ${ex.item.en}` : ex.item.en; }
    else { answer = ex.item.display; answerTr = ex.item.tr; meaning = ex.kind === 'listen' ? ex.item.en : null; }
  } else if (ex.type === 'build') {
    correct = checkBuild(ex, a.tiles.map(i => ex.tiles[i].t));
    if (ex.dir === 'toEnglish') answer = ex.item.en; else { answer = ex.item.display; answerTr = ex.item.tr; meaning = ex.dir === 'listen' ? ex.item.en : null; }
  } else if (ex.type === 'type') {
    const r = checkType(ex, a.text); correct = r.ok; note = r.note || null;
    answer = ex.dir === 'toEnglish' ? ex.item.en : ex.item.display;
  } else if (ex.type === 'speak') {
    answer = ex.item.display; answerTr = ex.item.tr; meaning = ex.item.en;
  }
  if (correct && ex.item?.note && ex.type !== 'intro') note = note || null;
  if (!correct && ex.item?.note) note = ex.item.note;
  L.checked = true;
  L.result = { correct, note, answer, answerTr, meaning, item: ex.item || null };
  const cp = cpOf(L.code);
  if (ex.item && L.mode !== 'letters') {
    recordAnswer(cp, ex.item.id, correct);
    if (correct && L.practiceMode === 'mistakes') clearMistake(cp, ex.item.id);
  }
  if (correct) { L.done++; A.sfx('right', S.settings.sound); }
  else {
    L.mistakes++; A.sfx('wrong', S.settings.sound);
    if (heartsOn() && !L.mode) loseHeart(S);
    const tries = (L.retried.has(L.idx) ? 1 : 0);
    if (!tries && ex.type !== 'speak') { const copy = { ...ex }; L.queue.push(copy); L.retried.add(L.queue.length - 1); }
    else L.done++;
  }
  save();
  render();
  // Play in this tap. A timer would start after iPad Safari has closed the sound gate.
  if (ex.item && (ex.type === 'build' || ex.type === 'type' || (ex.type === 'choice' && ex.kind !== 'toTarget'))) playItem(ex.item, false, L.code);
}

function nextEx() {
  const L = UI.lesson; const ex = curEx();
  if (!L.checked) {
    // intros and finished matches
    if (ex.type === 'match') {
      const cp = cpOf(L.code);
      for (const it of ex.items) recordAnswer(cp, it.id, !(L.ans.wrongKeys || []).includes(it.id));
      if (L.ans.wrongKeys?.length) L.mistakes++;
      save();
    }
    if (ex.type === 'intro' && L.mode !== 'letters') { const cp = cpOf(L.code); if (!cp.words[ex.item.id]) { cp.words[ex.item.id] = { s: 0, seen: 0, wrong: 0, last: dayNum() }; save(); } }
    L.done++;
  }
  if (L.checked && !L.result.correct && heartsOn() && !L.mode && heartsNow(S).n <= 0) { UI.sheet = { type: 'outOfHearts' }; render(); return; }
  L.idx++; L.checked = false; L.result = null; L.ans = freshAns();
  if (L.idx >= L.queue.length) return finish();
  render(); autoPlay();
}

function finish() {
  const L = UI.lesson;
  const res = finishLesson(S, { code: L.code, node: L.node, mode: L.mode, mistakes: L.mistakes, total: L.queue.length });
  res.seconds = Math.round((Date.now() - L.started) / 1000);
  save();
  A.sfx('done', S.settings.sound);
  const steps = ['summary'];
  if (res.extended) steps.push('streak');
  if (res.goalReached) steps.push('goal');
  for (const b of res.badges) steps.push('badge:' + b.id);
  UI.results = { res, steps, step: 0 };
  UI.screen = 'result'; UI.lesson = null; UI.scrollToCurrent = true;
  render();
}

function renderResult() {
  const R = UI.results, res = R.res, step = R.steps[R.step];
  let inner;
  if (step === 'summary') {
    const mm = Math.floor(res.seconds / 60), ss = String(res.seconds % 60).padStart(2, '0');
    inner = `${tiki('cheer', S.wearing, 170)}<h1>${res.perfect ? 'Perfect lesson!' : 'Lesson complete!'}</h1>
      <div class="rcards"><div class="rc xp"><small>XP</small><b>+${res.xp}</b></div><div class="rc acc"><small>Correct</small><b>${res.accuracy}%</b></div>
      <div class="rc time"><small>Time</small><b>${mm}:${ss}</b></div><div class="rc pearls"><small>Pearls</small><b>+${res.pearls}</b></div></div>`;
  } else if (step === 'streak') {
    inner = `<div class="flame">🔥</div><h1>${res.streak} day streak!</h1><p class="lead">${res.streak === 1 ? 'You started a streak! Come back tomorrow to keep it going.' : 'You learned something every day. Keep it up!'}${res.usedFreezes ? ` A streak freeze saved your streak.` : ''}</p>`;
  } else if (step === 'goal') {
    inner = `${tiki('cheer', S.wearing, 150)}<h1>Daily goal reached!</h1><p class="lead">You earned ${S.goal} XP today. Here are 10 bonus pearls ${pearl}</p>`;
  } else {
    const b = BADGES.find(x => 'badge:' + x.id === step);
    inner = `<div class="flame">${b.emoji}</div><h1>New badge: ${esc(b.name)}</h1><p class="lead">${esc(b.desc)}. +${b.pearls} pearls ${pearl}</p>`;
  }
  return `<div class="result">${inner}<button class="btn primary big" data-act="resultNext">Continue</button></div>`;
}

// ---------------- grown-ups area ----------------
function renderParent() {
  const P = UI.parent || (UI.parent = { view: 'home' });
  if (P.view === 'record') return renderRecorder();
  const voiceRows = LANGS.map(l => {
    const src = A.voiceSource(l, voicePref(l.code));
    const vs = A.voicesFor(l);
    const desc = src === 'device' ? `Device voice: ${esc(vs[0]?.name || '')}${vs.length > 1 ? ` (+${vs.length - 1} more)` : ''}`
      : src === 'robot' ? `Built-in ${esc(l.name)} voice clips` : 'No voice for this language on this device';
    const rec = P.recCounts?.[l.code] || 0;
    return `<div class="vrow"><span class="badge" style="--c:${l.color}">${l.badge}</span><div><b>${esc(l.name)}</b><small>${desc}${rec ? ` · ${rec} recorded by you` : ''}</small>
      ${l.bundledAudio && vs.length ? `<div class="seg mini">${['auto', 'robot'].map(p => `<button class="${voicePref(l.code) === p ? 'on' : ''}" data-act="voicePref" data-arg="${l.code}:${p}">${p === 'auto' ? 'Device voice' : 'Voice clips'}</button>`).join('')}</div>` : ''}</div>
      <button class="btn small" data-act="recordLang" data-arg="${l.code}">🎙️ Record</button></div>`;
  }).join('');
  const t = (key, label, desc) => `<label class="toggle"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-set="${key}" ${S.settings[key] ? 'checked' : ''}></label>`;
  return `<div class="parent"><header class="ptop"><button class="x" data-act="parentClose">✕</button><h1>Grown-ups</h1></header>
    <section><h2>Learning</h2>
      ${t('hearts', 'Use hearts', 'Lose a heart for each mistake, like a game. Switch off for stress-free learning.')}
      ${t('unlockAll', 'Open all lessons', 'Let your child jump to any lesson.')}
      ${t('speak', 'Speaking exercises', 'Uses the microphone and the browser\'s speech recognition.')}
    </section>
    <section><h2>Voices</h2><p class="sub">Your own recordings are always used first. A recording replaces the built-in voice for that word.</p>${voiceRows}
      <button class="btn small" data-act="testVoices">Check voices again</button></section>
    <section><h2>Backup</h2><p class="sub">Progress is saved in this browser on this device. Add WordWaves to the Home Screen so Safari keeps it. You can also save a backup file.</p>
      <div class="row"><button class="btn" data-act="exportData">⬇️ Save backup file</button>
      <label class="btn">⬆️ Load backup file<input type="file" accept="application/json,.json" id="importFile" hidden></label></div></section>
    <section><h2>Start over</h2><button class="btn danger" data-act="askReset">Erase all progress</button></section>
    <section><h2>About</h2><p class="sub">WordWaves ${VERSION}. An original language game with Tiki the sea turtle. Lessons are written for beginners; they have not yet been checked by native speakers of every language, so tell us if something sounds wrong. Telugu, and any language with voice clips in the app, uses those clips, so it works on iPad and iPhone even without a system voice for it. Your own recordings are still used first.</p></section>
  </div>`;
}
function renderRecorder() {
  const P = UI.parent, code = P.code, C = course(code), Lg = lang(code);
  const recs = new Set(P.recKeys || []);
  const row = (key, label, sub) => `<li><div class="w"><b>${esc(label)}</b><small>${esc(sub)}</small></div>
    ${P.recording === key ? `<button class="btn small danger" data-act="recStop" data-arg="${esc(key)}">■ Stop</button>`
      : `<button class="btn small" data-act="recStart" data-arg="${esc(key)}" ${P.recording ? 'disabled' : ''}>● ${recs.has(key) ? 'Redo' : 'Record'}</button>`}
    ${recs.has(key) ? `<button class="say" data-act="recPlay" data-arg="${esc(key)}">▶️</button><button class="say" data-act="recDel" data-arg="${esc(key)}">🗑️</button>` : ''}</li>`;
  return `<div class="parent"><header class="ptop"><button class="x" data-act="recBack">←</button><h1>Record ${esc(Lg.name)}</h1></header>
    <p class="sub">Tap Record, say the word, then tap Stop. ${recs.size} recorded. Recordings stay on this device only.${A.canRecord() ? '' : ' This browser cannot record sound.'}</p>
    ${C.letters ? `<details><summary>Letters</summary><ul class="wlist rec">${C.letters.groups.flatMap(g => g.letters).map(l => row(A.letterKey(l[0]), l[0], l[1])).join('')}</ul></details>` : ''}
    ${C.units.map((u, i) => `<details ${i === 0 ? 'open' : ''}><summary>Unit ${i + 1}: ${esc(u.title)}</summary><ul class="wlist rec">${[...u.words, ...u.sentences].map(it => row(it.id, it.display, `${it.tr ? it.tr + ' · ' : ''}${it.en}`)).join('')}</ul></details>`).join('')}
  </div>`;
}

// ---------------- actions ----------------
const ACT = {
  obNext() { UI.ob.step++; render(); },
  obName() { UI.ob.name = (document.getElementById('obName')?.value || '').trim(); UI.ob.step = 2; render(); },
  obLang(code) { UI.ob.lang = code; render(); playIntroSound(code); },
  obGoal(g) { UI.ob.goal = +g; render(); },
  obDone() {
    S.name = UI.ob.name; S.current = UI.ob.lang; S.goal = UI.ob.goal; S.onboarded = true;
    courseProgress(S, S.current); save(); askPersist(); UI.scrollToCurrent = true; render();
  },
  tab(t) { UI.tab = t; if (t === 'learn') UI.scrollToCurrent = true; render(); app.querySelector('.content')?.scrollTo?.(0, 0); },
  courses() { UI.sheet = { type: 'courses' }; render(); },
  switch(code) { S.current = code; courseProgress(S, code); save(); UI.sheet = null; UI.tab = 'learn'; UI.scrollToCurrent = true; render(); },
  node(id) { UI.sheet = { type: 'node', id }; render(); },
  startNode(id) { startNode(id); },
  guide(id) { UI.sheet = { type: 'guide', id }; render(); },
  closeSheet() { UI.sheet = null; render(); },
  closeSheetScrim(_, el, e) { if (e.target === el && UI.sheet?.type !== 'outOfHearts') { UI.sheet = null; render(); } },
  heartsInfo() { UI.sheet = { type: 'hearts' }; render(); },
  practice(mode) { startPractice(mode); },
  letters(i) { startLetters(+i); },
  practiceForHeart() { UI.sheet = null; UI.screen = 'main'; UI.lesson = null; startPractice(learnedIds(course(), cpOf()).length ? 'weak' : 'mistakes'); },
  refillContinue() {
    const r = buy(S, 'refill');
    if (!r.ok) return toast(r.why);
    save(); UI.sheet = null; nextEx();
  },
  buy(id) {
    const r = buy(S, id);
    if (!r.ok) return toast(r.why);
    A.sfx('coin', S.settings.sound); save(); toast('Bought!'); if (UI.sheet?.type === 'hearts') UI.sheet = null; render();
  },
  wear(id) { S.wearing = S.wearing === id ? null : id; save(); render(); },
  sayItem(id) { playItem(course().items[id]); },
  sayLetter(ch) { const l = course().letters.groups.flatMap(g => g.letters).find(x => x[0] === ch); if (l) playLetter([l[0], l[2] || l[0]]); },
  settings() { UI.sheet = { type: 'settings' }; render(); },
  setGoal(g) { S.goal = +g; save(); render(); },
  parentGate() { UI.sheet = { type: 'gate', a: 11 + Math.floor(Math.random() * 9), b: 3 + Math.floor(Math.random() * 7) }; render(); },
  gateCheck() {
    const v = +(document.getElementById('gateIn')?.value || 0);
    if (v === UI.sheet.a * UI.sheet.b) { UI.sheet = null; UI.screen = 'parent'; UI.parent = { view: 'home' }; render(); refreshRecCounts(); }
    else toast('That is not right. Ask a grown-up!');
  },
  parentClose() { UI.screen = 'main'; UI.parent = null; render(); },
  voicePref(arg) { const [code, p] = arg.split(':'); S.settings.voices = { ...S.settings.voices, [code]: p }; save(); render(); playIntroSound(code); },
  testVoices() { A.loadVoices().then(() => { render(); toast('Voices checked.'); }); },
  recordLang(code) {
    UI.parent = { view: 'record', code, recKeys: [] };
    render();
    A.listRecordings(code).then(async k => {
      await Promise.all(k.map(key => A.getRecording(code, key)));
      if (UI.parent?.code !== code) return;
      UI.parent.recKeys = k;
      render();
    });
  },
  recBack() { UI.parent = { view: 'home' }; render(); refreshRecCounts(); },
  async recStart(key) {
    try { await A.startRecording(); UI.parent.recording = key; render(); }
    catch { toast('The microphone is not available. Check the browser\'s microphone permission.'); }
  },
  async recStop(key) {
    const blob = await A.stopRecording(); UI.parent.recording = null;
    if (blob && blob.size > 500) { await A.saveRecording(UI.parent.code, key, blob); UI.parent.recKeys = await A.listRecordings(UI.parent.code); }
    render();
  },
  recPlay(key) { A.say(lang(UI.parent.code), { key, text: '' }, { pref: voicePref(UI.parent.code) }); },
  async recDel(key) { await A.deleteRecording(UI.parent.code, key); UI.parent.recKeys = await A.listRecordings(UI.parent.code); render(); },
  exportData() {
    const blob = new Blob([exportBackup(S)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wordwaves-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
  },
  askReset() { UI.sheet = { type: 'confirmReset' }; render(); },
  resetAll() { const keepVoices = S.settings.voices; S = load({ getItem: () => null }); S.settings.voices = keepVoices; save(); UI.sheet = null; UI.screen = 'main'; UI.ob = { step: 0, name: '', lang: null, goal: 20 }; render(); },
  // lesson
  quit() { UI.sheet = { type: 'quit' }; render(); },
  quitConfirm() { A.stopAll(); UI.sheet = null; UI.lesson = null; UI.screen = 'main'; save(); render(); },
  replay(arg) {
    const L = UI.lesson; const ex = L ? curEx() : null; if (!ex) return;
    if (ex.type === 'letterIntro' || ex.kind === 'letter') return playLetter([ex.letter[0], ex.speakText], L.code);
    playItem(ex.item, arg === 'slow', L.code);
  },
  pick(i) {
    const L = UI.lesson, ex = curEx(); if (L.checked) return;
    L.ans.pick = +i; A.sfx('tap', S.settings.sound);
    const c = ex.choices[+i];
    if (ex.kind === 'toTarget' || ex.kind === 'listen') playItem(course(L.code).items[c.key], false, L.code);
    if (ex.kind === 'letter' && c.big) playLetter([c.key, course(L.code).letters.groups.flatMap(g => g.letters).find(x => x[0] === c.key)?.[2] || c.key], L.code);
    render();
  },
  tile(i) { const L = UI.lesson; if (L.checked) return; L.ans.tiles.push(+i); A.sfx('tap', S.settings.sound); const t = curEx().tiles[+i]; if (curEx().dir !== 'toEnglish' && A.voiceSource(lang(L.code), voicePref(L.code)) === 'device') A.say(lang(L.code), { key: '_tile', text: t.t }, { pref: voicePref(L.code) }).catch(() => {}); render(); },
  untile(k) { const L = UI.lesson; if (L.checked) return; L.ans.tiles.splice(+k, 1); render(); },
  accent(ch) {
    const ta = document.getElementById('typeIn'); if (!ta) return;
    const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? ta.value.length;
    ta.value = ta.value.slice(0, s) + ch + ta.value.slice(e); UI.lesson.ans.text = ta.value;
    ta.focus(); ta.setSelectionRange(s + ch.length, s + ch.length);
    document.getElementById('checkBtn')?.removeAttribute('disabled');
  },
  mpick(arg) {
    const L = UI.lesson, ex = curEx(), a = L.ans;
    const side = arg[0], i = +arg.slice(1);
    a.mSel[side] = a.mSel[side] === i ? null : i; a.flash = null;
    if (side === 'L') playItem(course(L.code).items[ex.left[i].key], false, L.code); else A.sfx('tap', S.settings.sound);
    if (a.mSel.L != null && a.mSel.R != null) {
      const l = ex.left[a.mSel.L], r = ex.right[a.mSel.R];
      const C = course(L.code);
      if (l.key === r.key || C.items[l.key].en === C.items[r.key].en) { a.matched.push(l.key); if (l.key !== r.key) a.matched.push(r.key); A.sfx('pair', S.settings.sound); }
      else { a.flash = ['L' + a.mSel.L, 'R' + a.mSel.R]; a.wrongKeys = [...(a.wrongKeys || []), l.key]; A.sfx('wrong', S.settings.sound); }
      a.mSel = { L: null, R: null };
      if (new Set(a.matched).size >= ex.left.length) a.matched = ex.left.map(x => x.key);
    }
    render();
  },
  check() { doCheck(); },
  skip() { doCheck(false); },
  next() { nextEx(); },
  saidIt() { doCheck(true); },
  skipSpeak() { const L = UI.lesson; L.done++; L.idx++; L.checked = false; L.result = null; L.ans = freshAns(); if (L.idx >= L.queue.length) return finish(); render(); autoPlay(); },
  async mic() {
    const L = UI.lesson, ex = curEx(), a = L.ans;
    A.stopAll(); a.speak = 'listening'; render();
    try {
      const alts = await A.listen(lang(L.code).speechLang);
      a.attempts++;
      const ok = alts.some(h => checkSpeech(ex.item, h, lang(L.code).joiner));
      if (ok) { a.speak = 'ok'; doCheck(true); }
      else { a.speak = 'miss'; render(); }
    } catch (e) {
      UI.noMic = true; a.speak = null; render();
      toast('Speaking checks are not available here, so just say it out loud.');
    }
  },
  resultNext() {
    const R = UI.results; R.step++;
    if (R.step >= R.steps.length) { UI.results = null; UI.screen = 'main'; UI.tab = 'learn'; UI.scrollToCurrent = true; }
    render();
  },
};

function playIntroSound(code) {
  const C = buildCourse(LANG_BY_CODE[code]);
  A.say(LANG_BY_CODE[code], { key: 'hello', text: C.items.hello.text }, { pref: voicePref(code) });
}
async function refreshRecCounts() {
  const counts = await A.refreshRecordedCounts(LANGS.map(l => l.code));
  if (UI.parent) { UI.parent.recCounts = { ...counts }; if (UI.screen === 'parent') render(); }
}

// ---------------- wiring ----------------
export function init(root) {
  app = root;
  app.addEventListener('click', e => {
    A.unlockSfx();
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) fn(el.dataset.arg, el, e);
  });
  app.addEventListener('input', e => {
    if (e.target.id === 'typeIn' && UI.lesson) {
      UI.lesson.ans.text = e.target.value;
      const b = document.getElementById('checkBtn'); if (b) b.disabled = !e.target.value.trim();
    }
    if (e.target.id === 'obName') UI.ob.name = e.target.value;
  });
  app.addEventListener('change', e => {
    const k = e.target.dataset?.set;
    if (k) { S.settings[k] = e.target.checked; save(); render(); }
    if (e.target.id === 'importFile' && e.target.files[0]) {
      e.target.files[0].text().then(t => { S = importBackup(t); save(); toast('Backup loaded.'); render(); }).catch(err => toast(err.message));
    }
  });
  app.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.target.id === 'typeIn') { e.preventDefault(); if (UI.lesson.checked) nextEx(); else if (UI.lesson.ans.text.trim()) doCheck(); }
      else if (e.target.id === 'obName') { e.preventDefault(); ACT.obName(); }
      else if (e.target.id === 'gateIn') { e.preventDefault(); ACT.gateCheck(); }
    }
  });
  // Keyboard shortcuts for lessons (numbers pick answers, Enter checks).
  document.addEventListener('keydown', e => {
    if (UI.screen !== 'lesson' || UI.sheet || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    const ex = curEx();
    if (/^[1-9]$/.test(e.key) && ex.type === 'choice' && !UI.lesson.checked && ex.choices[+e.key - 1]) ACT.pick(String(+e.key - 1));
    else if (e.key === 'Enter') { e.preventDefault(); if (UI.lesson.checked || ex.type === 'intro' || ex.type === 'letterIntro') nextEx(); else if (document.getElementById('checkBtn') && !document.getElementById('checkBtn').disabled) doCheck(); }
  });
  A.loadVoices().then(() => { if (UI.screen === 'parent' || (UI.screen === 'main' && !UI.sheet)) render(); });
  A.refreshRecordedCounts(LANGS.map(l => l.code)).catch(() => {});
  render();
  // refresh hearts timer display now and then
  const iv = setInterval(() => { if (UI.screen === 'main' && !UI.sheet) { const el = app.querySelector('.hearts'); if (el) el.textContent = `❤️ ${heartsOn() ? heartsNow(S).n : '∞'}`; } }, 30000);
  iv?.unref?.();
}

// test hooks
export const _test = { get S() { return S; }, set S(v) { S = v; }, UI, ACT, render };
