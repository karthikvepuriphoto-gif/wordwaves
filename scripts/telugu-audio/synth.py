#!/usr/bin/env python3
"""Pre-generate Telugu clips with Microsoft's free neural voice (no API key).

Voice: te-IN-ShrutiNeural (Edge read-aloud), via the edge-tts package.
Output: mono MP3, 44.1 kHz, 96 kbps, which iPad Safari plays.

Letters are spoken three times and the clearest syllable is kept. A single
isolated vowel (అ, ఇ, ఉ, …) is often almost silent from this voice; the
repeat makes one audible syllable, and the file still says the letter once.

Usage (from this directory):
  node list-te.mjs > te_list.json
  python3 synth.py te_list.json ../../audio/te
"""
import array
import asyncio
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import edge_tts

VOICE = 'te-IN-ShrutiNeural'
WORD_RATE = '-6%'
LETTER_RATE = '-4%'
SR = 16000
TARGET_PEAK = int(32767 * (10 ** (-3 / 20)))  # about -3 dBFS
MAX_GAIN = 10 ** (20 / 20)  # do not boost more than +20 dB
CONCURRENCY = 4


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


async def fetch(text: str, rate: str) -> bytes:
    last = None
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(text, VOICE, rate=rate)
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


async def build_one(key: str, text: str, outdir: Path, sem: asyncio.Semaphore):
    async with sem:
        dest = outdir / f'{key}.mp3'
        if key.startswith('L_'):
            raw = await fetch(f'{text} {text} {text}', LETTER_RATE)
            cut = best_syllable(decode(raw))
            if peak_of(cut) < 2200:
                raw = await fetch(f'{text} {text} {text} {text}', '-2%')
                cut = best_syllable(decode(raw))
            if peak_of(cut) < 700:
                raise RuntimeError(f'{key} ({text}) is still too quiet to use')
            encode(cut, dest)
        else:
            raw = await fetch(text, WORD_RATE)
            cut = trim_silence(decode(raw))
            if peak_of(cut) < 700:
                raise RuntimeError(f'{key} ({text}) is silent')
            encode(cut, dest)
        print(f'ok {key}', flush=True)


async def main():
    listfile, outdir = sys.argv[1], Path(sys.argv[2])
    items = json.loads(Path(listfile).read_text())
    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(
        *(build_one(key, text, outdir, sem) for key, text in items),
        return_exceptions=True)
    failed = [(items[i][0], err) for i, err in enumerate(results) if isinstance(err, Exception)]
    if failed:
        for key, err in failed:
            print(f'FAIL {key}: {err}', flush=True)
        raise SystemExit(f'{len(failed)} of {len(items)} clips failed')
    print(f'done {len(items)} voice={VOICE}')


if __name__ == '__main__':
    asyncio.run(main())
