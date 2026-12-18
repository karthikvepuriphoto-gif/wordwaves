import ctypes, json, sys, wave, struct, subprocess, os, tempfile
tmpdir = tempfile.mkdtemp()
# pip install espeakng-loader  (eSpeak NG, GPL-3.0)
import espeakng_loader as el
lib = ctypes.CDLL(el.get_library_path())
CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
lib.espeak_Initialize.restype = ctypes.c_int
sr = lib.espeak_Initialize(1, 500, el.get_data_path().encode(), 0)
buf = []
@CB
def cb(wav, n, ev):
    if n > 0: buf.append(ctypes.string_at(wav, n * 2))
    return 0
lib.espeak_SetSynthCallback(cb)
voice, outdir, listfile = sys.argv[1], sys.argv[2], sys.argv[3]
assert lib.espeak_SetVoiceByName(voice.encode()) == 0
lib.espeak_SetParameter(1, int(sys.argv[4]) if len(sys.argv) > 4 else 135, 0)  # rate wpm
os.makedirs(outdir, exist_ok=True)
items = json.load(open(listfile))
for key, text in items:
    buf.clear()
    t = text.encode('utf-8') + b'\0'
    lib.espeak_Synth(t, len(t), 0, 1, 0, 1, None, None)
    lib.espeak_Synchronize()
    pcm = b''.join(buf)
    wpath = os.path.join(tmpdir, key + '.wav')
    os.makedirs(tmpdir, exist_ok=True)
    with wave.open(wpath, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wpath, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.1', '-ac', '1', '-ar', '22050', '-b:a', '40k', f'{outdir}/{key}.mp3'], check=True)
print('sr', sr, 'done', len(items))
