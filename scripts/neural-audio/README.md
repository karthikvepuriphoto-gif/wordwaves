# Tamil, Malayalam, Kannada and Marathi voice clips

`audio/ta/*.mp3`, `audio/ml/*.mp3`, `audio/kn/*.mp3` and `audio/mr/*.mp3` are natural neural voices, pre-generated so the site stays static on GitHub Pages. Nothing calls a speech service while the app is open, and there is no API key.

The voices are Microsoft Edge neural voices, through the free [edge-tts](https://github.com/rany2/edge-tts) package:

| Language | Voice |
|---|---|
| Tamil | **ta-IN-PallaviNeural** (female, ta-IN) |
| Malayalam | **ml-IN-SobhanaNeural** (female, ml-IN) |
| Kannada | **kn-IN-SapnaNeural** (female, kn-IN) |
| Marathi | **mr-IN-AarohiNeural** (female, mr-IN) |

Clips are mono MP3 at 44.1 kHz and 96 kbps, which iPad Safari plays. A grown-up's own recording still replaces the clip for that word.

Needs Python 3, ffmpeg and `pip install edge-tts`.

```
python3 scripts/neural-audio/synth.py ta
python3 scripts/neural-audio/synth.py ml
python3 scripts/neural-audio/synth.py kn
python3 scripts/neural-audio/synth.py mr
```

Then, from the project root, run `node scripts/make-sw.mjs` so offline mode notices the new sounds.

Isolated vowels come out almost silent if they are spoken once. `synth.py` speaks each letter three times and keeps the clearest syllable, so the file the child hears says the letter once.

Tamil ஃ is silent in the Edge neural voices. That one clip is made from ஹ், a short breath in the same Pallavi voice, so the letter is still audible.

Marathi ट and फ are whispered when spoken alone. Those clips are made from टअ and फअ in the same Aarohi voice, so the child still hears ṭa and pha.

The clip lists are `scripts/audio-lists/ta.tsv`, `ml.tsv`, `kn.tsv` and `mr.tsv`. Existing files larger than 1500 bytes are skipped, so a stopped run can be resumed.
