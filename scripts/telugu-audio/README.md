# Telugu robot voice clips

How `audio/te/*.mp3` were made. Needs Python 3, ffmpeg and `pip install espeakng-loader`.

```
cd scripts/telugu-audio
node list-te.mjs > te_list.json
python3 synth.py te ../../audio/te te_list.json 130
```

Run it again after changing Telugu words, phrases or letters, then run `node scripts/make-sw.mjs`.
