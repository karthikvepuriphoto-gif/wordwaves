# Tamil, Malayalam and Kannada voice clips

`audio/ta/*.mp3`, `audio/ml/*.mp3` and `audio/kn/*.mp3` are natural neural voices, pre-generated so the site stays static on GitHub Pages. Nothing calls a speech service while the app is open, and there is no API key.

The voices are Microsoft Edge neural voices, through the free [edge-tts](https://github.com/rany2/edge-tts) package:

| Language | Voice |
|---|---|
| Tamil | **ta-IN-PallaviNeural** (female, ta-IN) |
| Malayalam | **ml-IN-SobhanaNeural** (female, ml-IN) |
| Kannada | **kn-IN-SapnaNeural** (female, kn-IN) |

Clips are mono MP3 at 44.1 kHz and 96 kbps, which iPad Safari plays. A grown-up's own recording still replaces the clip for that word.

Needs Python 3, ffmpeg and `pip install edge-tts`.

```
python3 scripts/neural-audio/synth.py ta
python3 scripts/neural-audio/synth.py ml
python3 scripts/neural-audio/synth.py kn
```

Then, from the project root, run `node scripts/make-sw.mjs` so offline mode notices the new sounds.

Isolated vowels come out almost silent if they are spoken once. `synth.py` speaks each letter three times and keeps the clearest syllable, so the file the child hears says the letter once.

Tamil ஃ is silent in the Edge neural voices. That one clip is made from ஹ், a short breath in the same Pallavi voice, so the letter is still audible.

The clip lists are `scripts/audio-lists/ta.tsv`, `ml.tsv` and `kn.tsv`. Existing files larger than 1500 bytes are skipped, so a stopped run can be resumed.
