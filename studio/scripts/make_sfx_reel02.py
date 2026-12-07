# Sound effects for Reel02Rass, timed from src/reel02/timing.json (no music)
import json, math, os, random, struct, wave
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE if os.path.isdir(os.path.join(HERE, 'src')) else os.path.dirname(HERE)
SR = 44100
T = json.load(open(os.path.join(ROOT, 'src/reel02/timing.json')))
S, acc = {}, 0
for s in T['scenes']:
    n = round(s['len'] * 30)
    S[s['id']] = dict(s, start=acc / 30, len=n / 30); acc += n
buf = [0.0] * int(acc / 30 * SR)
random.seed(7)
def at(i, w=None, off=0.0):
    s = S[i]
    return s['start'] + off + (0 if w is None else s['lead'] + w - s['a'])
def add(t, dur, fn, vol):
    i0 = int(t * SR)
    for k in range(int(dur * SR)):
        if 0 <= i0 + k < len(buf):
            buf[i0 + k] += fn(k / SR, k / (dur * SR)) * vol
def tone(t, f, dur=0.25, vol=0.2, decay=14):
    add(t, dur, lambda x, p: (math.sin(2*math.pi*f*x) + 0.25*math.sin(4*math.pi*f*x)) * math.exp(-decay*x) * min(1, x*400), vol)
def whoosh(t, dur=0.45, vol=0.16):
    st = [0.0]
    def fn(x, p):
        a = 0.02 + 0.22 * math.sin(math.pi * p)
        st[0] += a * (random.uniform(-1, 1) - st[0])
        return st[0] * math.sin(math.pi * p) ** 2 * 2.2
    add(t, dur, fn, vol)
def popfx(t, vol=0.22, f=520):
    add(t, 0.12, lambda x, p: math.sin(2*math.pi*(f*x + 1800*x*x)) * (1-p)**2, vol)
def click(t, vol=0.18):
    add(t, 0.03, lambda x, p: random.uniform(-1, 1) * (1-p)**4 + math.sin(2*math.pi*2100*x)*(1-p)**3, vol)
def chime(t, notes=(784, 988, 1175, 1568), vol=0.16, gap=0.07):
    for i, f in enumerate(notes): tone(t + i*gap, f, 0.7, vol, 6)
def steps(a, b, vol=0.12):
    t = a
    while t < b:
        add(t, 0.07, lambda x, p: math.sin(2*math.pi*110*x) * (1-p)**3, vol); t += 0.37

for i, s in S.items():
    if s['start'] > 0 and i not in ('charger', 'match', 'down', 'jump'): whoosh(s['start'] - 0.18)
popfx(at('hook', off=0.05), 0.3, 300); whoosh(at('hook', off=0.55), 0.6, 0.18); popfx(at('hook', off=1.15), 0.4, 150)
for i in ('bill', 'charger', 'match'): popfx(at(i, off=S[i]['lead'] + 0.25), 0.24, 420)
for k in range(3): tone(at('down', off=2.4 + k*0.16), 330 - k*60, 0.18, 0.12, 12)
whoosh(at('jump', off=0.15), 0.6, 0.2); popfx(at('jump', off=0.85), 0.3, 160); steps(at('jump', off=1.0), at('jump', off=2.1))
popfx(at('notthis', 4.4), 0.3, 220)
for k in range(3): chime(at('quiet', 7.28, 0.35 + k*0.14), (2093, 2637), 0.08, 0.04)
steps(at('quiet', 8.9), at('quiet', 8.9, 1.4))
popfx(at('nonum', 10.96), 0.32, 180)
for k in range(4): tone(at('scan', off=0.4 + k*0.27), 1300, 0.06, 0.08, 40)
chime(at('scan', off=1.5), (1319, 1760), 0.18)
t = 0.2
while t < 2.4:
    click(at('wheel', off=t), 0.28); t += 0.045 + 0.2 * ((t - 0.2) / 2.2) ** 2.4
chime(at('wheel', off=2.5), (784, 988, 1175, 1568, 2093), 0.2, 0.08)
chime(at('data', 16.24), (988, 1319), 0.14)
for k in range(4): popfx(at('data', 17.0, k*0.45), 0.2, 420 + k*70)
popfx(at('cta', off=0.3), 0.3, 300); chime(at('cta', off=1.0), vol=0.15)

os.makedirs(os.path.join(ROOT, 'public/reel02'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public/reel02/sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32000)) for v in buf))
print('sfx', acc / 30, 's, peak', max(map(abs, buf)))
