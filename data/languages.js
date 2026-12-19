// The list of courses. To add a language, make data/lang/xx.js and add it here.
import te from './lang/te.js';
import es from './lang/es.js';
import fr from './lang/fr.js';
import hi from './lang/hi.js';
import de from './lang/de.js';
import it from './lang/it.js';
import pt from './lang/pt.js';
import ja from './lang/ja.js';
import zh from './lang/zh.js';
import ko from './lang/ko.js';
import ta from './lang/ta.js';
import ml from './lang/ml.js';
import kn from './lang/kn.js';
import mr from './lang/mr.js';
import { CLIPS } from './clips.js';

export const LANGS = [te, ta, ml, kn, mr, es, fr, hi, de, it, pt, ja, zh, ko];
// A language plays its own voice clips once they are in audio/<code>/ (see AUDIO.md).
for (const l of LANGS) l.bundledAudio = (CLIPS[l.code] || 0) > 0;
export const LANG_BY_CODE = Object.fromEntries(LANGS.map(l => [l.code, l]));
