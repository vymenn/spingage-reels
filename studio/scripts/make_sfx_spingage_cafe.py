# Sound effects for SpinGageCafe, timed from src/cafe/timing.json (no music)
import json, math, os, random, struct, wave
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE if os.path.isdir(os.path.join(HERE, 'src')) else os.path.dirname(HERE)
SR = 44100
T = json.load(open(os.path.join(ROOT, 'src/cafe/timing.json')))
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
    if s['start'] > 0 and i not in ('good', 'pays', 'win'): whoosh(s['start'] - 0.18)
tone(at('morning', off=1.7), 1320, 0.6, 0.12, 7); popfx(at('morning', off=1.2))
for w in (3.12, 4.36): chime(at('good', w), (988, 1319), 0.12)
for k in range(3): popfx(at('good', 5.6, k*0.18), 0.12, 700)
tone(at('pays', off=1.05), 2093, 0.35, 0.14, 12); tone(at('pays', off=1.12), 2637, 0.4, 0.12, 11)
popfx(at('pays', 8.16))
chime(at('pays', 9.04, 1.1), (1175, 880), 0.1, 0.12)
steps(at('good'), at('good', off=1.4)); steps(at('pays', 9.04), at('pays', off=S['pays']['len'] - 0.1))
steps(at('tomorrow', off=0.3), at('tomorrow', off=S['tomorrow']['len'] - 0.5))
for k, f in enumerate((392, 330, 262)): tone(at('tomorrow', off=3.2 + k*0.16), f, 0.4, 0.14, 7)
popfx(at('why', 14.72), 0.18, 300); popfx(at('why', 15.76))
# tape rewind
r0 = at('rewind', 17.8); r1 = at('rewind', off=S['rewind']['len'] - 0.45)
click(r0, 0.4)
add(r0, r1 - r0, lambda x, p: (math.sin(2*math.pi*(500*x + 260*x*x)) * (0.5 + 0.5*math.sin(2*math.pi*23*x)) + random.uniform(-0.35, 0.35)) * min(1, p*8) * min(1, (1-p)*8), 0.11)
click(r1, 0.4); whoosh(r1, 0.6, 0.25)
popfx(at('qr', 20.8, 0.25), 0.3, 240); chime(at('qr', 21.6), (1319, 1760), 0.1)
tone(at('scan', 23.4), 1760, 0.12, 0.18, 6); tone(at('scan', 23.4, 0.14), 2349, 0.2, 0.18, 8); popfx(at('scan', 23.68))
click(at('spin', 25.95), 0.35); popfx(at('spin', 25.97), 0.18, 800); popfx(at('spin', 26.55), 0.26, 260)
# wheel ticks follow the real angle
sp = S['spin']; last = 0
for fr in range(int(sp['len']*30*4)):
    x = fr / 120
    p = max(0, min(1, (x - 1.2) / (sp['len'] - 0.15 - 1.2)))
    n = int((360*5 + 360 - 22.5) * (1 - (1-p)**3) / 45)
    if n != last: click(sp['start'] + x, 0.16); last = n
chime(at('win', 27.92), vol=0.18); whoosh(at('win', 27.92), 0.8, 0.2)
popfx(at('win', 29.84), 0.28, 350); popfx(at('win', 30.24))
steps(at('back', off=0.1), at('back', 33.48, 0.1)); chime(at('back', 33.48, 0.3), vol=0.15)
for i in range(7): popfx(at('dash', off=0.45 + i*0.09), 0.09, 420 + i*70)
for i in range(3): click(at('dash', off=1.0 + i*0.25), 0.2)
for w in (38.04, 38.64, 39.3): popfx(at('who', w, -0.1), 0.24)
popfx(at('cta', off=0.1), 0.2, 300)
for k in range(4): click(at('cta', 42.0, 0.08 + k*0.135), 0.35)
popfx(at('cta', 42.9), 0.3); chime(at('cta', 42.9, 0.1), vol=0.15)

os.makedirs(os.path.join(ROOT, 'public/spingage-cafe'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public/spingage-cafe/sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32000)) for v in buf))
print('sfx', acc / 30, 's, peak', max(map(abs, buf)))
