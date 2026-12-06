"""TheSpinGage Ep2 "Haj Rebbah" - builds voice files, word timings, timeline and music/SFX from the raw takes.
Run from the project root:  python3 scripts/rebbah_audio.py
Texts and settings live in src/ep/rebbah/script.json (edit that for the next episodes)."""
import json, math, subprocess, wave
import numpy as np

SR, FPS = 44100, 30
CFG = json.load(open('src/ep/rebbah/script.json', encoding='utf-8'))
RAW = OUT = f"public/{CFG['dir']}/voice"  # raw .mp3 takes in, processed .wav out


def load(path, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def save(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def silences(x, thr_db=-36, min_s=0.14):
    hop = int(SR * 0.01)
    rms = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)])
    quiet = 20 * np.log10(rms / (rms.max() + 1e-9)) < thr_db + 6
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) * 0.01 >= min_s or i == 0 or j == len(quiet):
                out.append((i * 0.01, min(j * 0.01, len(x) / SR)))
            i = j
        else:
            i += 1
    return out


def tighten(x, keep_pause):
    """Trim the ends and shorten long internal pauses."""
    sil, dur = silences(x), len(x) / SR
    start = sil[0][1] - 0.04 if sil and sil[0][0] == 0 else 0
    end = sil[-1][0] + 0.09 if sil and sil[-1][1] >= dur - 0.02 else dur
    pieces, cur = [], max(0, start)
    for a, b in sil:
        if a <= start or b >= end:
            continue
        if b - a > keep_pause:
            pieces.append(x[int(cur * SR):int((a + keep_pause / 2) * SR)])
            cur = b - keep_pause / 2
    pieces.append(x[int(cur * SR):int(min(end, dur) * SR)])
    f = int(SR * 0.006)
    for p in pieces:
        if len(p) > 2 * f:
            p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    return np.concatenate(pieces)


def level(x, target=0.14):
    act = x[np.abs(x) > 0.02]
    x = x * (target / (np.sqrt(np.mean(act ** 2)) + 1e-9))
    return np.tanh(x * 1.1) / 1.1


def word_times(x, text):
    """Estimate word timings from the real pauses in the audio + word length."""
    words = text.split()
    w = np.array([len(t.strip('،؟:…!.«»"')) + 1.2 for t in words], float)
    punct = [t[-1] in '،؟:…!.' for t in words]
    dur = len(x) / SR
    pauses = [(a, b) for a, b in silences(x, min_s=0.12) if a > 0.15 and b < dur - 0.12]
    voiced_total = dur - sum(b - a for a, b in pauses)
    cum = np.cumsum(w) / w.sum()
    anchors, spent, used = [], 0.0, -1
    for a, b in pauses:
        frac = (a - spent) / voiced_total
        spent += b - a
        cands = [i for i in range(used + 1, len(words) - 1)]
        if not cands:
            break
        best = min(cands, key=lambda i: abs(cum[i] - frac) - (0.09 if punct[i] else 0))
        if abs(cum[best] - frac) < 0.2:
            anchors.append((best, a, b)); used = best
    segs, first, t0 = [], 0, 0.0
    for i, a, b in anchors:
        segs.append((first, i + 1, t0, a)); first, t0 = i + 1, b
    segs.append((first, len(words), t0, dur))
    res = []
    for i0, i1, a, b in segs:
        sw = w[i0:i1]
        edges = a + (b - a) * np.concatenate([[0], np.cumsum(sw) / sw.sum()])
        for k, i in enumerate(range(i0, i1)):
            res.append({'w': words[i], 's': round(float(edges[k]), 3), 'e': round(float(edges[k + 1]), 3)})
    return res


# ---------------------------------------------------------------- voices
lines = {}
for ln in CFG['lines']:
    x = load(f"{RAW}/{ln['id']}.mp3", CFG['narratorTempo'] if ln['who'] == 'N' else CFG['rebbahTempo'])
    x = level(tighten(x, ln.get('keepPause', 0.24)))
    save(f"{OUT}/{ln['id']}.wav", x)
    n = int(math.ceil(len(x) / SR * FPS))
    env = [float(np.sqrt(np.mean(x[int(i * SR / FPS):int((i + 1) * SR / FPS)] ** 2) + 1e-12)) for i in range(n)]
    lines[ln['id']] = {'dur': len(x) / SR, 'words': word_times(x, ln['text']), 'env': [round(v, 4) for v in env]}

# ---------------------------------------------------------------- timeline
scenes, frame = [], 0
for sc in CFG['scenes']:
    ln = lines[sc['line']]
    length = max(sc.get('min', 0), sc['lead'] + ln['dur'] + sc['tail'])
    frames = int(round(length * FPS))
    scenes.append({'id': sc['id'], 'line': sc['line'], 'from': frame, 'frames': frames, 'voiceAt': int(round(sc['lead'] * FPS)), **ln})
    frame += frames
json.dump({'total': frame, 'scenes': scenes}, open('src/ep/rebbah/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False)
for s in scenes:
    print(s['id'], f"start {s['from'] / FPS:6.2f}s  len {s['frames'] / FPS:5.2f}s")
print('TOTAL', frame / FPS)

# ---------------------------------------------------------------- music + sound effects (all synthesised here)
N = int(frame / FPS * SR) + SR
music, sfx = np.zeros(N), np.zeros(N)
rng = np.random.default_rng(7)
S = {s['id']: s for s in scenes}
at = lambda sid, off=0.0: S[sid]['from'] / FPS + off


def put(bus, t, x, g=1.0):
    i = int(t * SR)
    if 0 <= i < N:
        x = x[:N - i]; bus[i:i + len(x)] += x * g


def tt(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def lp(x, k):
    return np.convolve(x, np.ones(k) / k, 'same')


def tone(f, d, dec=8.0):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-dec * t) * np.minimum(1, t / 0.004)


def pluck(f, d=0.7):
    n = int(SR / f)
    buf = lp(rng.uniform(-1, 1, n), 4)
    out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]
        buf[i % n] = 0.4975 * (buf[i % n] + buf[(i + 1) % n])
    return out


def dum():
    t = tt(0.22)
    return np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 16)


def tek():
    t = tt(0.07)
    return (noise(0.07) - lp(noise(0.07), 8)) * np.exp(-t * 70)


def shaker():
    t = tt(0.05)
    return (noise(0.05) - lp(noise(0.05), 4)) * np.exp(-t * 60)


def pop(f=620):
    t = tt(0.12)
    return np.sin(2 * np.pi * (f + 900 * t) * t) * np.exp(-t * 28)


def whoosh(d=0.3):
    t = tt(d)
    return lp(noise(d), 10) * np.sin(np.pi * t / d) ** 2


# hijaz scale on D
D4 = 293.66
SC = [D4 * 2 ** (n / 12) for n in (0, 1, 4, 5, 7, 8, 10, 12)]
NOTES = {k: pluck(f) for k, f in enumerate(SC)}
BEAT = 60 / 100


def groove(t0, t1, gain, melody=True, drums=True, pattern=(0, 2, 3, 4, 3, 2, 1, 0)):
    step, i, t = BEAT / 2, 0, t0
    while t < t1 - 0.1:
        if drums:
            if i % 8 in (0, 4):
                put(music, t, dum(), gain * 0.9)
            if i % 8 in (2, 5, 6):
                put(music, t, tek(), gain * 0.45)
            put(music, t, shaker(), gain * 0.18)
        if melody and i % 2 == 0:
            put(music, t, NOTES[pattern[(i // 2) % len(pattern)]], gain * 0.55)
        if i % 16 == 0:
            put(music, t, tone(SC[0] / 4, 1.6, 1.6), gain * 0.5)
        t += step; i += 1


# intro mystery, game groove, silence at the reveal, sad bed, upbeat demo, outro
groove(at('s1', 0.2), at('s4'), 0.55, drums=False, pattern=(0, 1, 0, 4, 5, 4, 1, 0))
groove(at('s4'), at('s5') - 0.02, 0.8)
groove(at('s5', 1.0), at('s6'), 0.45, drums=False, pattern=(7, 4, 2, 0))
for k, n in enumerate((7, 5, 4, 3, 1, 0, 1, 0)):
    t = at('s6') + k * 0.62
    if t < at('d1') - 0.3:
        put(music, t, NOTES[n], 0.5); put(music, t, tone(SC[0] / 2, 0.8, 2.5), 0.2)
groove(at('d1'), at('s8'), 0.9)
groove(at('s8'), at('s9'), 0.75, pattern=(7, 5, 4, 7))
groove(at('s9'), frame / FPS - 0.05, 0.5, drums=False, pattern=(0, 4, 5, 4))
music[int(at('s5', -0.02) * SR):int(at('s5', 0.95) * SR)] = 0
music[int(frame / FPS * SR):] = 0

# door creak, soft steps out of the dark
t = tt(0.9)
f = 150 + 90 * t + 25 * np.sin(2 * np.pi * 7 * t)
creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t))
put(sfx, 0.05, lp(creak, 6) * np.sin(np.pi * t / 0.9), 0.16)
for k, off in enumerate((0.35, 0.8, 1.25)):
    put(sfx, at('s1', off), dum(), 0.2 + 0.05 * k)
# playful sting after the punchline
t = tt(0.6)
boing = np.sin(2 * np.pi * np.cumsum(220 + 140 * np.sin(2 * np.pi * 11 * t) * np.exp(-3 * t)) / SR) * np.exp(-4 * t)
put(sfx, at('s3', S['s3']['voiceAt'] / FPS + S['s3']['dur'] - 0.08), boing, 0.35)
# buttons + tick tock
w4 = S['s4']['words']
for key in CFG['buttonCues']:
    put(sfx, at('s4', S['s4']['voiceAt'] / FPS + w4[key]['s']), pop(), 0.35)
c0 = S['s4']['voiceAt'] / FPS + S['s4']['dur']
for k in range(4):
    put(sfx, at('s4', c0 + k * 0.5), tone(1500 if k % 2 == 0 else 1100, 0.07, 60), 0.4)
# reveal: scratch then warm ding
t = tt(0.22)
put(sfx, at('s5'), lp(noise(0.22), 3) * np.abs(np.sin(2 * np.pi * 11 * t)), 0.3)
for k, f0 in enumerate((659, 988, 1319)):
    put(sfx, at('s5', 0.2 + k * 0.06), tone(f0, 0.9, 5), 0.14)
# transitions (none into s9: hard cut)
for sid in ('s2', 's6', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 's8'):
    put(sfx, at(sid, -0.14), whoosh(), 0.35)
    if sid.startswith('d'):
        put(sfx, at(sid, 0.04), pop(480), 0.3)
dlen = lambda sid: S[sid]['frames'] / FPS
put(sfx, at('d2', dlen('d2') * 0.62), tone(1760, 0.18, 14), 0.35)
put(sfx, at('d2', dlen('d2') * 0.62 + 0.09), tone(2349, 0.2, 14), 0.3)
t, gap = 0.25, 0.045
while t < dlen('d3') * 0.86:
    put(sfx, at('d3', t), tek(), 0.35); t += gap; gap *= 1.13
put(sfx, at('d3', dlen('d3') * 0.88), tone(1319, 0.5, 7), 0.3)
put(sfx, at('d4', dlen('d4') * 0.38), pop(900), 0.35)
put(sfx, at('d4', dlen('d4') * 0.68), tone(880, 0.3, 10), 0.3)
for k in range(26):
    put(sfx, at('d5', 0.08 + rng.uniform(0, 0.7)), tek(), rng.uniform(0.2, 0.55))
for k, f0 in enumerate((784, 988, 1175, 1568)):
    put(sfx, at('d5', 0.1 + k * 0.08), tone(f0, 0.5, 7), 0.16)
put(sfx, at('d7', 0.45), pop(760), 0.4)
put(sfx, at('s8', 0.1), tone(523, 1.2, 3), 0.18); put(sfx, at('s8', 0.1), tone(784, 1.2, 3), 0.14)
put(sfx, at('s9'), dum(), 0.6)
# customer walking away
for k in range(5):
    put(sfx, at('s6', 0.4 + k * 0.78), dum(), 0.22 * (1 - k * 0.15))

# duck the music under the voices
duck = np.ones(N)
for s in scenes:
    a = int((s['from'] + s['voiceAt']) / FPS * SR)
    duck[max(0, a - int(0.08 * SR)):a + int((s['dur'] + 0.08) * SR)] = 0.45
duck = lp(duck, 2205)
mix = music * duck * 0.16 + sfx * 0.55
mix = np.tanh(mix)[:int(frame / FPS * SR)]
save(f"public/{CFG['dir']}/music_sfx.wav", mix)
