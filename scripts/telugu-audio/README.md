# Telugu voice clips

`audio/te/*.mp3` is a natural Telugu voice, pre-generated so the site stays static on GitHub Pages. Nothing calls a speech service while the app is open, and there is no API key.

The voice is Microsoft Edge's neural Telugu voice **te-IN-ShrutiNeural** (female, te-IN), through the free [edge-tts](https://github.com/rany2/edge-tts) package. Clips are mono MP3 at 44.1 kHz and 96 kbps, which iPad Safari plays. A grown-up's own recording still replaces the clip for that word.

Needs Python 3, ffmpeg and `pip install edge-tts`.

```
cd scripts/telugu-audio
node list-te.mjs > te_list.json
python3 synth.py te_list.json ../../audio/te
```

Then, from the project root, run `node scripts/make-sw.mjs` so offline mode notices the new sounds.

Isolated vowels such as ఇ and ఉ come out almost silent if they are spoken once. `synth.py` speaks each letter three times and keeps the clearest syllable, so the file the child hears says the letter once.

`te_list.json` is only a working file. Do not commit it.
