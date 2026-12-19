// Writes AUDIO.md and scripts/audio-lists/<code>.tsv: every voice clip a language needs,
// with its file name and exactly what it should say. Run: node scripts/audio-list.mjs
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { LANG_BY_CODE } from '../data/languages.js';
import { buildCourse } from '../js/engine.js';
import { letterKey } from '../js/audio.js';

const CODES = ['te', 'ta', 'ml', 'kn', 'mr'];
const root = new URL('../', import.meta.url);
mkdirSync(new URL('scripts/audio-lists/', root), { recursive: true });

function clipsFor(code) {
  const C = buildCourse(LANG_BY_CODE[code]);
  const rows = [];
  for (const u of C.units) {
    for (const it of u.words) rows.push({ file: `audio/${code}/${it.id}.mp3`, say: it.text, tr: it.tr || '', en: it.en, kind: 'word' });
    for (const it of u.sentences) rows.push({ file: `audio/${code}/${it.id}.mp3`, say: it.text, tr: it.tr || '', en: it.en, kind: 'phrase' });
  }
  for (const g of C.letters?.groups || []) for (const l of g.letters) {
    rows.push({ file: `audio/${code}/${letterKey(l[0])}.mp3`, say: l[2] || l[0], tr: l[1], en: `letter ${l[0]}`, kind: 'letter' });
  }
  return rows;
}

let md = `# Voice clips

WordWaves plays a recorded MP3 for each word, phrase and letter of a language when the files are in \`audio/<code>/\`.
iPads and iPhones have no system voice for Telugu, Tamil, Malayalam, Kannada or Marathi, so these clips are how those languages talk.
A grown-up's own recording (Grown-ups → Voices → Record) still plays first.

| Language | Folder | Clips needed | Clips when this list was made |
|---|---|---|---|
`;
const lists = {};
for (const code of CODES) {
  const rows = clipsFor(code); lists[code] = rows;
  const have = rows.filter(r => existsSync(new URL(r.file, root))).length;
  md += `| ${LANG_BY_CODE[code].name} | \`audio/${code}/\` | ${rows.length} | ${have} |\n`;
  writeFileSync(new URL(`scripts/audio-lists/${code}.tsv`, root),
    'file\tsay\ttransliteration\tenglish\tkind\n' + rows.map(r => [r.file, r.say, r.tr, r.en, r.kind].join('\t')).join('\n') + '\n');
}
md += `
## How to add clips

1. Make one MP3 per row below. Name it exactly as the **File** column, and say exactly the text in **Say this** (native script).
   The same lists are in \`scripts/audio-lists/<code>.tsv\` (tab-separated) for scripts.
2. Put the files in the folder, for example \`audio/ta/hello.mp3\`.
3. Run \`node scripts/make-sw.mjs\`. This updates \`data/clips.js\`, which tells the app the language now has clips, and the offline file list.
   **Without this step the app does not use the new clips.**
4. Run \`npm test\`. It checks that \`data/clips.js\` is up to date and that every file name matches a word, phrase or letter.

**Format:** MP3, mono, 22.05 or 44.1 kHz, 48 to 96 kbps, with the silence trimmed from the start and end.
Use a calm, clear voice at a slightly slow pace; the snail button slows clips down further.
Letters are single sounds. Say the letter on its own (for example அ, க), not a word that starts with it.

A language can have some clips and not others: a missing clip is simply silent, so add the whole set.
`;
for (const code of CODES) {
  const L = LANG_BY_CODE[code];
  md += `\n## ${L.name} (${L.native}): ${lists[code].length} clips\n\n`;
  if (code === 'te') { md += `Telugu already has all its clips. Its list is in \`scripts/audio-lists/te.tsv\` in case they are made again.\n`; continue; }
  md += '| File | Say this | Sounds like | English |\n|---|---|---|---|\n';
  for (const r of lists[code]) md += `| \`${r.file.replace(`audio/${code}/`, '')}\` | ${r.say} | ${r.tr} | ${r.en} |\n`;
}
writeFileSync(new URL('AUDIO.md', root), md);
console.log('AUDIO.md', Object.entries(lists).map(([c, r]) => `${c}:${r.length}`).join(' '));
