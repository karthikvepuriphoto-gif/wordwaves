#!/usr/bin/env python3
"""Pre-generate Tamil, Malayalam, Kannada and Marathi clips with Microsoft's free neural voices.

No API key. Voices (Edge read-aloud, via the edge-tts package):
  ta  ta-IN-PallaviNeural
  ml  ml-IN-SobhanaNeural
  kn  kn-IN-SapnaNeural
  mr  mr-IN-AarohiNeural

Output: mono MP3, 44.1 kHz, 96 kbps, which iPad Safari plays.

Letters are spoken three times and the clearest syllable is kept. A single
isolated vowel is often almost silent from these voices; the repeat makes one
audible syllable, and the file still says the letter once.

Tamil ஃ (aytham) is silent in every Edge Tamil neural voice. The clip is made
from ஹ், the closest short breath Pallavi will say, so the letter is audible.

Marathi ट and फ are whispered when spoken alone. Those clips are made from
टअ and फअ, the same letter with its inherent vowel, so the child still hears
ṭa and pha.

Usage (from the project root):
  python3 scripts/neural-audio/synth.py ta
  python3 scripts/neural-audio/synth.py ml
  python3 scripts/neural-audio/synth.py kn
  python3 scripts/neural-audio/synth.py mr
"""
import array
import asyncio
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import edge_tts

VOICES = {
    'ta': 'ta-IN-PallaviNeural',
    'ml': 'ml-IN-SobhanaNeural',
    'kn': 'kn-IN-SapnaNeural',
    'mr': 'mr-IN-AarohiNeural',
}
WORD_RATE = '-6%'
LETTER_RATE = '-4%'
SR = 16000
TARGET_PEAK = int(32767 * (10 ** (-3 / 20)))  # about -3 dBFS
MAX_GAIN = 10 ** (20 / 20)  # do not boost more than +20 dB
CONCURRENCY = 4
ROOT = Path(__file__).resolve().parents[2]
# Native-script text the voice can actually say, when the isolated letter is silent.
LETTER_SPEAK = {
    ('ta', 'ஃ'): 'ஹ்',
    # Aarohi whispers isolated ट and फ. Adding the inherent अ keeps the letter sound (ṭa, pha).
    ('mr', 'ट'): 'टअ',
    ('mr', 'फ'): 'फअ',
}


def decode(mp3: bytes) -> array.array:
    with tempfile.NamedTemporaryFile(suffix='.mp3') as raw:
        raw.write(mp3)
        raw.flush()
        proc = subprocess.run(
            ['ffmpeg', '-v', 'error', '-i', raw.name, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
            check=True, capture_output=True)
    samples = array.array('h')
    samples.frombytes(proc.stdout)
    if sys.byteorder != 'little':
        samples.byteswap()
    return samples


def peak_of(samples) -> int:
    return max((abs(x) for x in samples), default=0)


def apply_gain(samples) -> array.array:
    peak = peak_of(samples)
    if peak < 1:
        raise RuntimeError('silent audio')
    gain = min(TARGET_PEAK / peak, MAX_GAIN)
    out = array.array('h', (max(-32767, min(32767, int(x * gain))) for x in samples))
    return out


def trim_silence(samples, thresh=450):
    n = len(samples)
    start = 0
    while start < n and abs(samples[start]) < thresh:
        start += 1
    end = n - 1
    while end > start and abs(samples[end]) < thresh:
        end -= 1
    if end <= start:
        return samples
    pre = int(0.04 * SR)
    post = int(0.12 * SR)
    return samples[max(0, start - pre):min(n, end + 1 + post)]


def best_syllable(samples):
    """Keep the loudest burst, so a repeated letter becomes one clear sound."""
    frame = int(0.02 * SR)
    if len(samples) < frame:
        return samples
    rms = []
    for i in range(0, len(samples) - frame + 1, frame):
        chunk = samples[i:i + frame]
        energy = sum(x * x for x in chunk) / len(chunk)
        rms.append(energy ** 0.5)
    if not rms:
        return samples
    peak = max(rms)
    thresh = max(peak * 0.28, 180)
    active = [i for i, v in enumerate(rms) if v >= thresh]
    if not active:
        return samples
    groups = []
    start = prev = active[0]
    for i in active[1:]:
        if i <= prev + 2:
            prev = i
        else:
            groups.append((start, prev))
            start = prev = i
    groups.append((start, prev))

    def group_peak(a, b):
        return max(rms[a:b + 1])

    a, b = max(groups, key=lambda g: group_peak(*g))
    s0 = max(0, a * frame - int(0.05 * SR))
    s1 = min(len(samples), (b + 1) * frame + int(0.10 * SR))
    if s1 - s0 > int(0.72 * SR):
        window = int(0.42 * SR)
        best_i, best_e = 0, -1
        for i in range(s0, max(s0 + 1, s1 - window + 1), frame):
            energy = sum(x * x for x in samples[i:i + window])
            if energy > best_e:
                best_e, best_i = energy, i
        s0, s1 = best_i, min(len(samples), best_i + window)
    if s1 - s0 < int(0.12 * SR):
        mid = (s0 + s1) // 2
        s0 = max(0, mid - int(0.12 * SR))
        s1 = min(len(samples), mid + int(0.24 * SR))
    return samples[s0:s1]


def encode(samples, dest: Path):
    gained = apply_gain(samples)
    lead = array.array('h', [0] * int(0.04 * SR))
    tail = array.array('h', [0] * int(0.11 * SR))
    pcm = lead + gained + tail
    if sys.byteorder != 'little':
        pcm.byteswap()
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
        wav_path = tmp.name
    try:
        with wave.open(wav_path, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        subprocess.run(
            ['ffmpeg', '-y', '-v', 'error', '-i', wav_path, '-ac', '1', '-ar', '44100',
             '-codec:a', 'libmp3lame', '-b:a', '96k', str(dest)],
            check=True)
    finally:
        Path(wav_path).unlink(missing_ok=True)


def load_list(code: str):
    path = ROOT / 'scripts' / 'audio-lists' / f'{code}.tsv'
    items = []
    for i, line in enumerate(path.read_text(encoding='utf-8').splitlines()):
        if i == 0 or not line.strip():
            continue
        file, say, *_rest = line.split('\t')
        key = Path(file).stem
        items.append((key, say))
    return items


async def fetch(text: str, voice: str, rate: str) -> bytes:
    last = None
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate)
            audio = bytearray()
            async for chunk in comm.stream():
                if chunk['type'] == 'audio':
                    audio.extend(chunk['data'])
            if len(audio) < 500:
                raise RuntimeError('empty audio from voice')
            return bytes(audio)
        except Exception as err:  # noqa: BLE001 — retry transient Edge disconnects
            last = err
            await asyncio.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f'voice failed for {text!r}: {last}')


async def build_one(key: str, text: str, voice: str, outdir: Path, sem: asyncio.Semaphore):
    async with sem:
        dest = outdir / f'{key}.mp3'
        if dest.exists() and dest.stat().st_size > 1500:
            print(f'skip {key}', flush=True)
            return
        if key.startswith('L_'):
            spoken = LETTER_SPEAK.get((outdir.name, text), text)
            raw = await fetch(f'{spoken} {spoken} {spoken}', voice, LETTER_RATE)
            cut = best_syllable(decode(raw))
            if peak_of(cut) < 2200:
                raw = await fetch(f'{spoken} {spoken} {spoken} {spoken}', voice, '-2%')
                cut = best_syllable(decode(raw))
            if peak_of(cut) < 700:
                raise RuntimeError(f'{key} ({text}) is still too quiet to use')
            encode(cut, dest)
        else:
            raw = await fetch(text, voice, WORD_RATE)
            cut = trim_silence(decode(raw))
            if peak_of(cut) < 700:
                raise RuntimeError(f'{key} ({text}) is silent')
            encode(cut, dest)
        print(f'ok {key}', flush=True)


async def main():
    if len(sys.argv) < 2 or sys.argv[1] not in VOICES:
        raise SystemExit('usage: python3 synth.py ta|ml|kn|mr')
    code = sys.argv[1]
    voice = VOICES[code]
    outdir = ROOT / 'audio' / code
    items = load_list(code)
    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(
        *(build_one(key, text, voice, outdir, sem) for key, text in items),
        return_exceptions=True)
    failed = [(items[i][0], err) for i, err in enumerate(results) if isinstance(err, Exception)]
    if failed:
        for key, err in failed:
            print(f'FAIL {key}: {err}', flush=True)
        raise SystemExit(f'{len(failed)} of {len(items)} clips failed')
    print(f'done {len(items)} voice={voice}')


if __name__ == '__main__':
    asyncio.run(main())
