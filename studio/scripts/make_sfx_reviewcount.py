# Sound effects for ReviewCount, timed from src/review/timing.json (no music)
import json, math, os, random, struct, wave
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE if os.path.isdir(os.path.join(HERE, 'src')) else os.path.dirname(HERE)
SR = 44100
T = json.load(open(os.path.join(ROOT, 'src/review/timing.json')))
S, acc = {}, 0
for s in T['scenes']:
    n = round((s['lead'] + s['b'] - s['a'] + s['tail']) * 30)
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
    if s['start'] > 0: whoosh(s['start'] - 0.18)
popfx(at('ask', 1.12), 0.24, 300); steps(at('ask', off=0.2), at('ask', off=1.8))
for k in range(20): popfx(at('twenty', off=0.1 + k*0.09), 0.08, 420 + k*25)
for k in range(30): click(at('month', off=0.2 + k*1.7/30), 0.12)
for k in range(3): popfx(at('imagine', 8.8, k*0.3), 0.22, 500 + k*120)
for k in range(30): popfx(at('count', off=k*0.04), 0.07, 600 + (k % 5)*110)
chime(at('count', off=1.6))
for k in range(12): tone(at('year', off=0.2 + k*0.1), 523 * 2 ** (k/12), 0.18, 0.09, 12)
chime(at('year', 13.84), vol=0.18)
for k, f in enumerate((523, 392, 311, 233)): tone(at('now', off=0.1 + k*0.18), f, 0.4, 0.12, 7)
popfx(at('now', off=0.9), 0.26, 240)
for k in range(5): popfx(at('notall', off=0.1 + k*0.12), 0.1, 450)
chime(at('notall', 19.4), (988, 1319), 0.13); popfx(at('notall', 19.6))
popfx(at('fifth', off=0.3)); popfx(at('fifth', off=0.7), 0.2, 660); chime(at('fifth', off=1.4), (784, 1175), 0.12)
steps(at('problem', off=0.2), at('problem', off=S['problem']['len'] - 0.4))
popfx(at('problem', 24.96), 0.2, 280); popfx(at('problem', 25.88))
popfx(at('qr', 26.96, 0.1), 0.3, 220)
for k in range(3): popfx(at('qr', 28.64, k*0.3), 0.16, 520 + k*90)
for k in range(3): popfx(at('honest', off=0.1 + k*0.25), 0.18, 420 + k*100)
chime(at('honest', 30.84), (1047, 1319), 0.12)
for k in range(4): click(at('calc', off=0.35 + k*0.4), 0.3)
popfx(at('calc', 33.88), 0.24, 600)
for k in range(6): click(at('cta', 35.04, 0.06 + k*0.117), 0.35)
popfx(at('cta', 36.2), 0.3); chime(at('cta', 36.2, 0.1), vol=0.15)

os.makedirs(os.path.join(ROOT, 'public/review'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public/review/sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32000)) for v in buf))
print('sfx', acc / 30, 's, peak', max(map(abs, buf)))
