// Plays through WordWaves in a pretend browser (jsdom) at iPad and iPhone screen sizes.
// jsdom does not draw anything, so this checks the screens and taps work, not how they look.
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<script type="module">[\s\S]*?<\/script>/, '');
let n = 0;

async function boot({ width, height, touch }) {
  const dom = new JSDOM(html, { url: 'https://example.org/wordwaves/', pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, 'innerWidth', { value: width }); Object.defineProperty(w, 'innerHeight', { value: height });
  if (touch) w.ontouchstart = null;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLElement.prototype.scrollTo = function () {};
  const played = [];
  w.Audio = class {
    constructor(u) { this._src = ''; if (u) { this._src = u; played.push(u); } }
    set src(v) { this._src = v || ''; if (v) played.push(v); }
    get src() { return this._src; }
    play() { return Promise.resolve(); }
    pause() {}
    load() {}
    setAttribute() {}
  };
  for (const k of ['window', 'document', 'localStorage', 'navigator', 'HTMLElement', 'Node', 'Blob', 'URL', 'Audio']) {
    Object.defineProperty(globalThis, k, { value: k === 'window' ? w : w[k], configurable: true, writable: true });
  }
  // a fresh copy of the app for each run
  const main = await import(`../js/main.js?run=${n++}`);
  main.init(w.document.getElementById('app'));
  for (let i = 0; i < 5; i++) await tick();
  return { w, d: w.document, main, played };
}
const click = (d, sel) => {
  const el = typeof sel === 'string' ? d.querySelector(sel) : sel;
  assert.ok(el, `nothing to tap for ${sel}`);
  assert.ok(!el.disabled, `${sel} is disabled`);
  el.dispatchEvent(new d.defaultView.MouseEvent('click', { bubbles: true }));
};
const tick = () => new Promise(r => setTimeout(r, 0));

// Answers whatever exercise is on screen correctly, using the app's own lesson data.
function answerCurrent(env) {
  const { d, main } = env; const L = main._test.UI.lesson; const ex = L.queue[L.idx];
  if (ex.type === 'intro' || ex.type === 'letterIntro') return click(d, '#checkBtn');
  if (ex.type === 'choice') {
    const i = ex.choices.findIndex(c => c.key === ex.answer);
    click(d, `[data-act="pick"][data-arg="${i}"]`); click(d, '#checkBtn');
  } else if (ex.type === 'build') {
    const used = new Set();
    for (const t of ex.answer) {
      const tile = ex.tiles.find(x => x.t === t && !used.has(x.i)); used.add(tile.i);
      click(d, `.bank [data-act="tile"][data-arg="${tile.i}"]`);
    }
    click(d, '#checkBtn');
  } else if (ex.type === 'type') {
    const ta = d.getElementById('typeIn');
    ta.value = ex.dir === 'toEnglish' ? ex.item.en : ex.item.text;
    ta.dispatchEvent(new d.defaultView.Event('input', { bubbles: true }));
    click(d, '#checkBtn');
  } else if (ex.type === 'match') {
    for (const l of ex.left) {
      const li = ex.left.indexOf(l), ri = ex.right.findIndex(r => r.key === l.key);
      click(d, `[data-arg="L${li}"]`); click(d, `[data-arg="R${ri}"]`);
    }
    return click(d, '#checkBtn');
  } else if (ex.type === 'speak') {
    click(d, '[data-act="saidIt"]');
  }
  const fb = d.querySelector('.feedback');
  assert.ok(fb, 'no feedback shown');
  assert.ok(fb.classList.contains('good'), `marked wrong: ${ex.type} ${ex.kind || ex.dir || ''} ${ex.item?.id || ''}`);
  click(d, '.feedback [data-act="next"]');
}

for (const [name, size] of [['iPad', { width: 820, height: 1180, touch: true }], ['iPhone', { width: 390, height: 844, touch: true }]]) {
  test(`${name}: first visit, Telugu lesson, results, streak and progress saved`, async () => {
    const env = await boot(size); const { d, main } = env;
    assert.match(d.body.textContent, /Hi! I'm Tiki/);
    click(d, '[data-act="obNext"]');
    d.getElementById('obName').value = 'Arjun';
    d.getElementById('obName').dispatchEvent(new d.defaultView.Event('input', { bubbles: true }));
    click(d, '[data-act="obName"]');
    assert.equal(d.querySelectorAll('.lang-card').length, 14);
    click(d, '[data-act="obLang"][data-arg="te"]');
    click(d, '[data-act="obNext"]');
    click(d, '[data-act="obGoal"][data-arg="10"]');
    click(d, '[data-act="obDone"]');
    // Learn path
    assert.ok(d.querySelector('.top .cname').textContent.includes('Telugu'));
    assert.equal(d.querySelectorAll('.unit').length, 12);
    const cur = d.querySelector('.node.current'); assert.ok(cur);
    click(d, cur); click(d, '[data-act="startNode"]');
    assert.ok(d.querySelector('.lesson'));
    let guard = 0;
    while (main._test.UI.screen === 'lesson' && guard++ < 80) answerCurrent(env);
    assert.equal(main._test.UI.screen, 'result');
    assert.match(d.body.textContent, /Perfect lesson/);
    while (main._test.UI.screen === 'result') click(d, '[data-act="resultNext"]');
    const S = main._test.S;
    assert.equal(S.name, 'Arjun'); assert.equal(S.current, 'te'); assert.ok(S.xp >= 15);
    assert.equal(S.streak.count, 1);
    assert.ok(Object.keys(S.courses.te.words).length >= 3, JSON.stringify(S.courses));
    const saved = JSON.parse(d.defaultView.localStorage.getItem('wordwaves.v1'));
    assert.equal(saved.xp, S.xp);
    assert.ok(env.played.some(u => typeof u === 'string' && u.includes('audio/te/') && u.endsWith('.mp3')), 'Telugu voice clips were played');
    // a wrong answer costs a heart and comes back later in the lesson
    click(d, d.querySelector('.node.current')); click(d, '[data-act="startNode"]');
    const L = main._test.UI.lesson;
    while (L.queue[L.idx].type === 'intro') click(d, '#checkBtn');
    const ex = L.queue[L.idx]; const before = L.queue.length;
    if (ex.type === 'choice') {
      const wrong = ex.choices.findIndex(c => c.key !== ex.answer && c.text !== ex.choices.find(x => x.key === ex.answer).text);
      click(d, `[data-act="pick"][data-arg="${wrong}"]`); click(d, '#checkBtn');
      assert.ok(d.querySelector('.feedback.bad'));
      assert.equal(L.queue.length, before + 1);
      assert.ok(d.querySelector('.lhearts').textContent.includes('4'));
    }
    click(d, '[data-act="quit"]'); click(d, '[data-act="quitConfirm"]');
    assert.equal(main._test.UI.screen, 'main');
  });

  test(`${name}: other tabs, Spanish, typing with accent buttons, shop, grown-ups area`, async () => {
    const env = await boot(size); const { d, main } = env;
    main._test.S.onboarded = true; main._test.S.current = 'es'; main._test.render();
    for (const t of ['practice', 'words', 'shop', 'me', 'learn']) { click(d, `[data-act="tab"][data-arg="${t}"]`); assert.ok(d.querySelector(`.tab-${t}`)); }
    click(d, '[data-act="courses"]'); assert.equal(d.querySelectorAll('.lang-row').length, 14);
    click(d, '[data-act="switch"][data-arg="fr"]'); assert.equal(main._test.S.current, 'fr');
    // a typing exercise with accent buttons
    const E = await import('../js/engine.js'); const { LANG_BY_CODE } = await import('../data/languages.js');
    const C = E.buildCourse(LANG_BY_CODE.es); main._test.S.current = 'es';
    main._test.UI.lesson = { queue: [E.makeType(C, C.items.goodbye, 'toTarget')], idx: 0, done: 0, mistakes: 0, retried: new Set(), started: Date.now(), ans: { pick: null, tiles: [], text: '', mSel: { L: null, R: null }, matched: [] }, checked: false, code: 'es', mode: 'practice', node: null };
    main._test.UI.screen = 'lesson'; main._test.render();
    const ta = d.getElementById('typeIn'); ta.value = 'adi';
    ta.dispatchEvent(new d.defaultView.Event('input', { bubbles: true }));
    ta.setSelectionRange(3, 3);
    click(d, '[data-act="accent"][data-arg="ó"]');
    ta.value += 's'; ta.dispatchEvent(new d.defaultView.Event('input', { bubbles: true }));
    assert.equal(ta.value, 'adiós');
    click(d, '#checkBtn'); assert.ok(d.querySelector('.feedback.good'));
    click(d, '.feedback [data-act="next"]');
    assert.equal(main._test.UI.screen, 'result');
    while (main._test.UI.screen === 'result') click(d, '[data-act="resultNext"]');
    // shop
    main._test.S.pearls = 300; click(d, '[data-act="tab"][data-arg="shop"]');
    click(d, '[data-act="buy"][data-arg="glasses"]'); assert.equal(main._test.S.wearing, 'glasses');
    // grown-ups gate
    click(d, '[data-act="tab"][data-arg="me"]'); click(d, '[data-act="parentGate"]');
    const { a, b } = main._test.UI.sheet; d.getElementById('gateIn').value = String(a * b);
    click(d, '[data-act="gateCheck"]'); assert.equal(main._test.UI.screen, 'parent');
    assert.ok(d.body.textContent.includes('Built-in Telugu voice'), 'Telugu shows its built-in voice when the device has none');
    assert.ok(d.body.textContent.includes('Built-in Tamil voice'), 'Tamil shows its built-in voice when the device has none');
    assert.ok(d.body.textContent.includes('Built-in Malayalam voice'), 'Malayalam shows its built-in voice when the device has none');
    assert.ok(d.body.textContent.includes('Built-in Kannada voice'), 'Kannada shows its built-in voice when the device has none');
    assert.ok(d.body.textContent.includes('Built-in Marathi voice'), 'Marathi shows its built-in voice when the device has none');
    assert.ok(d.body.textContent.includes('Your own recordings are always used first'));
    assert.ok(d.querySelector('[data-act="recordLang"]'), 'grown-ups can still record a voice');
    const hearts = d.querySelector('[data-set="hearts"]'); hearts.checked = false;
    hearts.dispatchEvent(new d.defaultView.Event('change', { bubbles: true }));
    assert.equal(main._test.S.settings.hearts, false);
    click(d, '[data-act="parentClose"]');
    assert.ok(d.querySelector('.hearts').textContent.includes('∞'));
  });

  test(`${name}: letters practice for Telugu`, async () => {
    const env = await boot(size); const { d, main } = env;
    main._test.S.onboarded = true; main._test.S.current = 'te'; main._test.render();
    click(d, '[data-act="tab"][data-arg="practice"]');
    click(d, '[data-act="letters"][data-arg="0"]');
    let guard = 0;
    while (main._test.UI.screen === 'lesson' && guard++ < 80) answerCurrent(env);
    assert.equal(main._test.UI.screen, 'result');
    assert.equal(main._test.S.stats.letters, 1);
  });

  test(`${name}: Tamil, Malayalam, Kannada and Marathi play bundled voice clips`, async () => {
    const env = await boot(size); const { d, main } = env;
    main._test.S.onboarded = true;
    for (const code of ['ta', 'ml', 'kn', 'mr']) {
      main._test.S.current = code; main._test.render();
      click(d, '[data-act="tab"][data-arg="words"]');
      click(d, '[data-act="sayItem"][data-arg="hello"]');
      click(d, '[data-act="sayLetter"][data-arg="' + d.querySelector('.letter b').textContent + '"]');
      assert.ok(env.played.some(u => typeof u === 'string' && u.includes(`audio/${code}/hello.mp3`)), `${code} hello clip was played`);
      assert.ok(env.played.some(u => typeof u === 'string' && u.includes(`audio/${code}/L_`) && u.endsWith('.mp3')), `${code} letter clip was played`);
    }
  });
}

test('page is set up for the iPad and iPhone home screen', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /apple-touch-icon/);
  assert.match(page, /apple-mobile-web-app-capable/);
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  assert.match(css, /safe-area-inset-bottom/);
  // nothing in the styles is wider than an iPhone screen
  for (const m of css.replace(/@media[^{]*\{/g, '').matchAll(/(?<![-\w])(?:width|min-width):\s*(\d+)px/g)) assert.ok(+m[1] <= 390, `fixed width ${m[0]}`);
});
