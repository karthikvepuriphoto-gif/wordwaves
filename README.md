# WordWaves 🐢🌊

A language-learning game for kids, made first for an iPad. Learn with **Tiki the sea turtle** in short lessons, keep a daily streak, earn pearls and dress Tiki up.

WordWaves is an original app. Its name, mascot, art and sounds are its own. It uses the same kind of game ideas that many learning apps use: short lessons on a path, XP, streaks and hearts.

**Play it:** https://karthikvepuriphoto-gif.github.io/wordwaves/ (works once the repository is public and GitHub Pages is on).

## Languages

| | Language | Written as |
|---|---|---|
| te | Telugu (తెలుగు) | Telugu script, with English letters underneath |
| ta | Tamil (தமிழ்) | Tamil script, with English letters |
| ml | Malayalam (മലയാളം) | Malayalam script, with English letters |
| kn | Kannada (ಕನ್ನಡ) | Kannada script, with English letters |
| mr | Marathi (मराठी) | Devanagari, with English letters |
| es | Spanish | |
| fr | French | |
| hi | Hindi (हिन्दी) | Devanagari, with English letters |
| de | German | |
| it | Italian | |
| pt | Portuguese (Brazil) | |
| ja | Japanese (日本語) | hiragana and katakana, with English letters |
| zh | Chinese (中文) | simplified characters, with pinyin |
| ko | Korean (한국어) | Hangul, with English letters |

Every language has the same 12 units: Say hello, My family, Numbers 1 to 10, Colours, Animals, Food and drinks, My body, Home and school, Things I do, Nature and weather, Describing things, Days and time. That is 118 words and 38 phrases per language, in 59 lessons. Telugu, Tamil, Malayalam, Kannada, Marathi, Hindi, Japanese and Korean also have **letter lessons** for their alphabets.

## What's in it

- **Learning path** with units, lessons, phrase lessons and a unit challenge.
- **Kinds of exercise:** new-word cards, pick the picture, pick the meaning, listen and pick, match pairs, build the sentence from word tiles, type the answer (with accent buttons), and speak it out loud.
- **Gentle marking:** capitals, punctuation and small typos are fine. A missing accent counts as right, with a little note.
- **Game parts:** XP, daily goal, day streak with streak freezes, 5 hearts that come back over time, pearls, a shop with outfits for Tiki, and 15 badges.
- **Practice:** fix my mistakes, make fading words stronger, listening, speaking.
- **Words tab:** every word and phrase, with its strength.
- **Grown-ups area** (behind a times-table question): switch hearts off, open all lessons, choose voices, record your own voice for any word, save or load a backup.
- Works offline once opened, and from the Home Screen.

## Sound

1. **Your own recordings** come first. A grown-up can record any word in the Grown-ups area. Recordings stay on that device.
2. **The device's own voice** (the browser's speech voices). iPads and iPhones have voices for Spanish, French, Hindi, German, Italian, Portuguese, Japanese, Chinese and Korean.
3. **Telugu, Tamil, Malayalam and Kannada voice clips.** iPads and iPhones don't have speech voices for these languages. WordWaves includes a sound clip for every word, phrase and letter: Telugu (207), Tamil (192), Malayalam (206) and Kannada (206). They were made ahead of time with Microsoft Edge neural voices (`te-IN-ShrutiNeural`, `ta-IN-PallaviNeural`, `ml-IN-SobhanaNeural`, `kn-IN-SapnaNeural`) and are ordinary MP3 files, so they play on iPad Safari with no internet call and no API key. A grown-up's recording in the Grown-ups area is used instead of the clip for that word. If a device does have a voice for the language, a grown-up can choose that or the built-in clips. [AUDIO.md](AUDIO.md) lists every file and what it should say.
4. **Marathi clips** work the same way once their MP3 files are added. [AUDIO.md](AUDIO.md) lists every file and what it should say. Until then Marathi plays only a device voice if the device has one, or a grown-up's recordings, and leaves out listening exercises.

Speaking exercises use the browser's speech recognition where it exists. If it isn't there, or doesn't know the language, the child says it out loud and taps **I said it!**

## Put it on the iPad

Open the link in **Safari**, tap the **Share** button, then **Add to Home Screen**. It opens full screen like an app, and Safari keeps its progress.

Progress is saved on the device in the browser, not online. Use **Grown-ups → Save backup file** to keep a copy.

## Accuracy

The words and phrases were written for beginners and checked carefully, but **no native speaker has checked them yet**. If something sounds wrong, fix it in `data/lang/<code>.js`.

## Make changes

No build step. It is plain HTML, CSS and JavaScript.

```
npm install     # only needed for the tests
npm test        # lesson tests and pretend-iPad/iPhone screen tests
node scripts/make-sw.mjs   # run after changing files, so offline mode picks them up
```

To try it on a computer, serve the folder, for example `python3 -m http.server`, and open http://localhost:8000.

### Add a language

1. Copy `data/lang/es.js` to `data/lang/<code>.js` and translate every word and phrase. Phrase words are split by spaces so they can become tiles. For a language written without spaces, set `joiner: ''` and still put spaces between the tiles.
2. Add it to `data/languages.js`.
3. Run `npm test`. It tells you about any missing word, or English letters that don't line up with the tiles.

### Add words

Add them to a unit in `data/curriculum.js`, then add the translation to every file in `data/lang/`. `npm test` lists any that are missing.

## Credits

Code, art and Tiki: original for WordWaves. Voice clips: pre-generated with Microsoft Edge neural voices (te-IN-ShrutiNeural, ta-IN-PallaviNeural, ml-IN-SobhanaNeural, kn-IN-SapnaNeural) through [edge-tts](https://github.com/rany2/edge-tts). The app does not contact that service while it is running.
