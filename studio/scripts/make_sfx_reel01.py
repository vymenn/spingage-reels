# Sound effects for Reel01Zaafan, timed from src/reel01/timing.json (no music)
import json, math, os, random, struct, wave
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE if os.path.isdir(os.path.join(HERE, 'src')) else os.path.dirname(HERE)
SR = 44100
T = json.load(open(os.path.join(ROOT, 'src/reel01/timing.json')))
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
    if s['start'] > 0 and i not in ('silence',): whoosh(s['start'] - 0.18)
popfx(at('hook', off=0.05), 0.3, 300); steps(at('hook', off=0.1), at('hook', off=1.6)); popfx(at('hook', off=1.0), 0.2, 260)
click(at('hot', off=0.8), 0.4); popfx(at('hot', off=1.0), 0.2, 240)
for k in range(5): whoosh(at('cold', off=0.3 + k*0.28), 0.24, 0.09)
chime(at('cold', off=1.6), (1568, 2093, 2637), 0.1, 0.05); popfx(at('cold', off=2.1), 0.2, 240)
for w, f in ((5.52, 300), (6.8, 360), (7.92, 430)): popfx(at('all', w), 0.26, f)
whoosh(at('flyer', off=0.2), 0.7, 0.2); popfx(at('flyer', off=0.5)); popfx(at('flyer', off=0.9), 0.3, 620)
for k in range(4): tone(at('scan', off=0.4 + k*0.35), 1300, 0.06, 0.08, 40)
chime(at('scan', off=1.9), (1319, 1760), 0.18)
t = 0.3
while t < 3.1:
    click(at('wheel', off=t), 0.3); t += 0.045 + 0.2 * ((t - 0.3) / 2.8) ** 2.4
chime(at('wheel', off=3.25), (784, 988, 1175, 1568, 2093), 0.2, 0.08); popfx(at('wheel', off=3.25), 0.3, 200)
for k in range(5): tone(at('silence', off=0.35 + k*0.07), 4200, 0.04, 0.05, 30)
for k in range(5): tone(at('silence', off=1.15 + k*0.07), 4200, 0.04, 0.05, 30)
chime(at('but', 11.28), (988, 1319), 0.13)
steps(at('back', off=0.3), at('back', off=2.2)); chime(at('back', off=2.4), (1047, 1319, 1568), 0.15)
for w, f in ((8.0, 420), (8.8, 520), (9.4, 660)): popfx(at('brand', w, -0.1), 0.28, f)
popfx(at('cta', off=0.3), 0.3, 300); chime(at('cta', off=1.0), vol=0.15)

os.makedirs(os.path.join(ROOT, 'public/reel01'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public/reel01/sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32000)) for v in buf))
print('sfx', acc / 30, 's, peak', max(map(abs, buf)))
