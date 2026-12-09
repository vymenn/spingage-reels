import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';
import timing from './reel03/timing.json';
import {Confetti, Cup, Gift, Layer, Person, QR, Wheel, clamp, ease, mix, pop, prog} from './cafe/art';

const NAVY = '#15172e';
const ORANGE = '#F58220';
const PURPLE = '#8B5CF6';
const CREAM = '#FBF5EC';
const RED = '#C9372C';
const GREEN = '#22A06B';
const GOLD = '#FFC94D';
const TEAL = '#1F9BB5';
const SAM = '#2E7D6B';
const GREY = '#8d8da0';
const FONT = 'CairoSG, sans-serif';

type S = {id: string; v?: string; a?: number; b?: number; lead?: number; len: number; from: number; frames: number};
let acc = 0;
const SCENES: S[] = (timing.scenes as Omit<S, 'from' | 'frames'>[]).map((s) => {
  const frames = Math.round(s.len * FPS);
  const r = {...s, from: acc, frames};
  acc += frames;
  return r;
});
export const REEL03_FRAMES = acc;

/* word times are seconds inside each voice file */
type W = [string, number];
const WORDS: Record<string, W[]> = {
  hook: [['نهار', 0.4], ['دخل', 0.64], ['السماوي', 0.88], ['لقهوة', 1.44], ['سي', 1.92], ['المعطي', 2.16]],
  eye: [['أولدي،', 0.08], ['راك', 0.96], ['فيك', 1.28], ['العين...', 1.47]],
  gone: [['الكليان', 2.24], ['ديالك', 2.76], ['مشاو.', 3.04], ['جيب', 3.84], ['الصندوق', 4.04], ['نرقيه.', 4.44]],
  first: [['قبل،', 0.28], ['سكاني', 0.64], ['هادي', 1.08], ['ا', 1.32], ['الشريف.', 1.4]],
  scan: [['السماوي', 3.01], ['سكاني...', 3.48]],
  wheel: [['والعجلة', 4.32], ['بدات', 4.8], ['كدور...', 5.28], ['وبقى', 5.92], ['مبلوكي', 6.2], ['فيها.', 6.72]],
  again: [['دور', 5.28], ['عاوتاني...', 5.48], ['عاوتاني!', 6.32]],
  next: [['لا.', 2.16], ['المرة', 2.72], ['الجاية.', 3.12]],
  when: [['ايمتا', 7.43], ['نرجع؟', 7.68]],
  orclient: [['السماوي', 7.35], ['ولا', 7.84], ['كليان.', 8.16]],
  brand: [['TheSpinGage', 9.04], ['كيخلي', 9.84], ['الناس', 10.24], ['ترجع،', 10.56], ['بلا', 11.2], ['سحر.', 11.44]],
  cta: [['دخل', 12.08], ['للرابط', 12.4], ['فالبيو.', 12.8]],
};

const useFonts = () => {
  const [handle] = useState(() => delayRender('cairo'));
  useEffect(() => {
    const faces: Promise<unknown>[] = [];
    for (const w of ['600', '800']) {
      faces.push(loadFont({family: 'CairoSG', url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`), weight: w, unicodeRange: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'}));
      faces.push(loadFont({family: 'CairoSG', url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`), weight: w, unicodeRange: 'U+0000-00FF,U+2000-206F'}));
    }
    Promise.all(faces).then(() => continueRender(handle)).catch((e) => cancelRender(e));
  }, [handle]);
};

type P = {sc: S; t: number};
const at = (sc: S, w: number) => (sc.lead ?? 0) + (w - (sc.a ?? 0));
const talking = (sc: S, t: number) => sc.v !== undefined && t > (sc.lead ?? 0) && t < at(sc, sc.b ?? 0) - 0.15;

const Pill: React.FC<{top: number; bg?: string; color?: string; size?: number; p?: number; children: React.ReactNode}> = ({top, bg = '#fff', color = NAVY, size = 44, p = 1, children}) => (
  <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top, display: 'flex', justifyContent: 'center', opacity: clamp(p), transform: `scale(${p})`}}>
    <div style={{padding: '8px 44px 16px', borderRadius: 70, background: bg, color, direction: 'rtl', fontFamily: FONT, fontWeight: 800, fontSize: size, boxShadow: '0 16px 36px rgba(30,15,5,.18)', whiteSpace: 'nowrap'}}>{children}</div>
  </div>
);

const Words: React.FC<P & {color: string; size: number}> = ({sc, t, color, size}) => (
  <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.38}}>
    {(WORDS[sc.id] ?? []).map(([word, w], i) => {
      const p = pop(t, at(sc, w) - 0.08, 0.28);
      return <span key={i} style={{display: 'inline-block', unicodeBidi: 'isolate', opacity: clamp(p), transform: `translateY(${(1 - p) * 30}px)`, color}}>{word}</span>;
    })}
  </div>
);

/* narrator captions */
const Line: React.FC<P & {color?: string; top?: number; size?: number}> = ({color = NAVY, top = 230, size = 74, ...p}) => (
  <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top}}>
    <Words {...p} color={color} size={size} />
  </div>
);

/* character speech bubble */
const Bubble: React.FC<P & {name: string; tone: string; size?: number}> = ({sc, t, name, tone, size = 72}) => {
  const p = pop(t, (sc.lead ?? 0) - 0.12, 0.3);
  const shake = tone === RED && talking(sc, t) ? Math.sin(t * 46) * 3 : 0;
  return (
    <>
      <Pill top={220} bg={tone} color="#fff" size={38} p={p}>{name}</Pill>
      <div style={{position: 'absolute', left: SAFE_LEFT + 20, width: SAFE_WIDTH - 40, top: 326, minHeight: 130, padding: '10px 20px 20px', boxSizing: 'border-box', borderRadius: 48, background: '#fff', border: `8px solid ${tone}`, boxShadow: '0 22px 50px rgba(60,20,10,.18)', opacity: clamp(p), transform: `translateX(${shake}px) scale(${p})`}}>
        <Words sc={sc} t={t} color={tone} size={size} />
      </div>
    </>
  );
};

const Bg: React.FC<{t: number; heat?: number; grey?: number}> = ({t, heat = 0, grey = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg,${CREAM},#F3E3CF)`}} />
    <AbsoluteFill style={{background: RED, opacity: heat * 0.15}} />
    <AbsoluteFill style={{background: NAVY, opacity: grey * 0.14}} />
    <div style={{position: 'absolute', left: -220 + Math.sin(t * 0.6) * 30, top: 300, width: 640, height: 640, borderRadius: 999, background: ORANGE, opacity: 0.07}} />
  </AbsoluteFill>
);

const Cafe: React.FC<{t: number; zoom?: number; ox?: number; oy?: number; children?: React.ReactNode}> = ({t, zoom = 1, ox = 540, oy = 1200, children}) => (
  <Layer style={{transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px`}}>
    <rect x={150} y={680} width={300} height={390} rx={34} fill="#fff" />
    <rect x={168} y={698} width={264} height={354} rx={22} fill="#BFE3F0" />
    <circle cx={356} cy={780} r={44} fill={GOLD} />
    <path d="M300 700 V1052 M168 878 H432" stroke="#fff" strokeWidth={14} />
    <rect x={640} y={860} width={300} height={20} rx={10} fill="#8A5A3B" />
    {[676, 748, 820, 892].map((x, i) => <path key={x} d={`M${x - 24} ${810 - (i % 2) * 14} h48 l-8 ${50 + (i % 2) * 14} h-32 Z`} fill={[ORANGE, PURPLE, NAVY, ORANGE][i]} />)}
    {[50, 1030].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(t * 1.3 + i) * 2.5} ${x} 0)`}>
        <line x1={x} y1={0} x2={x} y2={530} stroke={NAVY} strokeWidth={5} />
        <path d={`M${x - 58} 590 Q${x - 54} 524 ${x} 524 Q${x + 54} 524 ${x + 58} 590 Z`} fill={NAVY} />
        <circle cx={x} cy={600} r={18} fill={GOLD} />
      </g>
    ))}
    <rect x={-300} y={1520} width={1700} height={700} fill="#C98F62" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 160 - 300} y={1520} width={80} height={700} fill="#fff" opacity={0.08} />)}
    {children}
  </Layer>
);

const Table: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 1600)`}>
    <ellipse cx={0} cy={6} rx={110} ry={20} fill="#000" opacity={0.14} />
    <rect x={-12} y={-200} width={24} height={196} fill={NAVY} />
    <ellipse cx={0} cy={-4} rx={74} ry={15} fill={NAVY} />
    <ellipse cx={0} cy={-206} rx={136} ry={31} fill="#8A5A3B" />
    <ellipse cx={0} cy={-216} rx={136} ry={31} fill="#A8714B" />
  </g>
);

/* Si Maati: feet at y=1640, top of head at about 846 when s=1.35 */
const MY = 1640;
const MS = 1.35;
const HEAD = MY - MS * 588;
const Matti: React.FC<{x: number; t: number; armR?: number; armL?: number; lean?: number; headDown?: number; hold?: 'phone' | null; bendR?: number; walk?: number}> = ({x, t, ...r}) => (
  <Person x={x} y={MY} s={MS} t={t} body={PURPLE} apron={NAVY} {...r} />
);

/* the small client who sits on your head */
const Tiny: React.FC<{x: number; y: number; t: number; wild?: number; s?: number; walk?: number; flip?: boolean}> = ({x, y, t, wild = 0, s = 0.5, walk = 0, flip}) => (
  <Person
    x={x + wild * Math.sin(t * 34) * 6}
    y={y - wild * Math.abs(Math.sin(t * 11)) * 22}
    s={s} t={t} body={RED} legs="#3A2A24" walk={walk} flip={flip}
    armL={14 + wild * (110 + Math.sin(t * 17) * 40)}
    armR={-14 - wild * (110 + Math.cos(t * 15) * 40)}
  />
);

const Sweat: React.FC<{x: number; y: number; t: number; p?: number}> = ({x, y, t, p = 1}) => (
  <g opacity={p}>
    {[-1, 1].map((d, i) => {
      const q = (t * 1.1 + i * 0.5) % 1;
      return <path key={d} d={`M${x + d * 125} ${y + q * 70} q-18 30 0 40 q18 -10 0 -40 Z`} fill="#6FB6D6" opacity={1 - q} />;
    })}
  </g>
);

/* round icon showing what he is asking for */
const Ask: React.FC<{x: number; y: number; t: number; p: number; kind: 'bill' | 'charger' | 'tv'}> = ({x, y, t, p, kind}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 5) * 8}) scale(${p})`} opacity={clamp(p)}>
    <circle r={104} cy={10} fill="#000" opacity={0.1} />
    <circle r={104} fill="#fff" stroke={RED} strokeWidth={9} />
    {kind === 'bill' ? (
      <g>
        <path d="M-40 -60 H40 V56 L24 44 L8 56 L-8 44 L-24 56 L-40 44 Z" fill={CREAM} stroke={NAVY} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-20 -32 H20 M-20 -8 H20 M-20 16 H4" stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
      </g>
    ) : null}
    {kind === 'charger' ? (
      <g stroke={NAVY} strokeWidth={10} strokeLinecap="round" fill="none">
        <rect x={-34} y={-28} width={68} height={56} rx={14} fill={NAVY} />
        <path d="M-16 -28 V-56 M16 -28 V-56" />
        <path d="M0 28 Q0 68 42 58" />
      </g>
    ) : null}
    {kind === 'tv' ? (
      <g>
        <rect x={-64} y={-44} width={128} height={86} rx={12} fill={GREEN} stroke={NAVY} strokeWidth={10} />
        <circle cx={-6 + Math.sin(t * 6) * 30} cy={0} r={15} fill="#fff" stroke={NAVY} strokeWidth={5} />
        <path d="M-26 62 H26 M0 46 V62" stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

/* ---------- scenes ---------- */
const SY = 1640;
const Sam: React.FC<{x: number; t: number; s?: number; armL?: number; armR?: number; walk?: number; flip?: boolean; wild?: number; hold?: 'cup' | null; headDown?: number}> = ({x, t, s = 1.3, wild = 0, ...r}) => (
  <Person x={x + wild * Math.sin(t * 30) * 5} y={SY - wild * Math.abs(Math.sin(t * 10)) * 26} s={s} t={t} body={SAM} legs="#25364a" hair="short" {...r} />
);

const Hook = ({t}: P) => {
  const x = mix(1300, 800, ease(prog(t, 0.2, 1.8)));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t} zoom={1 + t * 0.01}>
        <Matti x={300} t={t} armL={8} armR={-8} />
        <Table x={560} />
        <Sam x={x} t={t} walk={x > 805 ? 1 : 0} />
      </Cafe>
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 200, direction: 'rtl', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 82, lineHeight: 1.75, color: NAVY, transform: `scale(${1 + 0.05 * (1 - prog(t, 0, 0.35))})`}}>
        نهار دخل <span style={{color: '#fff', background: SAM, padding: '0 26px 10px', borderRadius: 24, whiteSpace: 'nowrap'}}>السماوي</span><br />لقهوة سي المعطي
      </div>
    </>
  );
};

const Eye = ({sc, t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t} zoom={1.03} oy={900}>
      <Matti x={290} t={t} armL={8} armR={-8} />
      <Table x={540} />
      <Sam x={790} t={t} armL={20} armR={-70 - Math.sin(t * 6) * 12} wild={talking(sc, t) ? 0.35 : 0} />
    </Cafe>
    <Bubble sc={sc} t={t} name="السماوي" tone={SAM} />
  </>
);

const MoneyBox: React.FC<{x: number; y: number; p: number; t: number}> = ({x, y, p, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 5) * 8}) scale(${p})`} opacity={clamp(p)}>
    <circle r={104} cy={10} fill="#000" opacity={0.1} />
    <circle r={104} fill="#fff" stroke={SAM} strokeWidth={9} />
    <rect x={-56} y={-36} width={112} height={78} rx={14} fill={NAVY} />
    <rect x={-56} y={-36} width={112} height={26} rx={12} fill={ORANGE} />
    <circle cx={0} cy={14} r={16} fill={GOLD} />
  </g>
);

const Gone = ({sc, t}: P) => (
  <>
    <Bg t={t} grey={0.6} />
    <Cafe t={t} zoom={1.04} oy={900}>
      <Matti x={290} t={t} armL={8} armR={-8} />
      <Table x={540} />
      <Sam x={790} t={t} armL={20} armR={-60 - Math.sin(t * 6) * 14} wild={talking(sc, t) ? 0.3 : 0} />
      <MoneyBox x={820} y={760} t={t} p={pop(t, at(sc, 4.04))} />
    </Cafe>
    <Bubble sc={sc} t={t} name="السماوي" tone={SAM} size={64} />
  </>
);

const QrCard: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill="#000" opacity={0.14} transform="translate(0 14)" />
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill={ORANGE} />
    <QR x={0} y={-30} size={200} />
    <Txt y={182} size={52} fill="#fff">سكاني ولعب</Txt>
  </g>
);

const First = ({sc, t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t} zoom={1.03} oy={900}>
      <Matti x={300} t={t} armL={8} armR={-34} />
      <Table x={560} />
      <Sam x={820} t={t} armL={8} armR={-8} />
      <g opacity={0}><circle r={1} /></g>
    </Cafe>
    <Layer><QrCard x={560} y={1050} s={0.62 * pop(t, at(sc, 0.64))} /></Layer>
    <Bubble sc={sc} t={t} name="سي المعطي" tone={PURPLE} />
  </>
);

const Phone: React.FC<{y?: number; p?: number; children: React.ReactNode}> = ({y = 1090, p = 1, children}) => (
  <g transform={`translate(540 ${y}) scale(${p})`}>
    <rect x={-300} y={-480} width={600} height={1000} rx={80} fill="#000" opacity={0.14} transform="translate(0 22)" />
    <rect x={-300} y={-480} width={600} height={1000} rx={80} fill={NAVY} />
    <rect x={-276} y={-456} width={552} height={952} rx={60} fill="#fff" />
    <rect x={-80} y={-440} width={160} height={36} rx={18} fill={NAVY} />
    {children}
  </g>
);
const Txt: React.FC<{x?: number; y: number; size: number; fill?: string; children: string}> = ({x = 0, y, size, fill = NAVY, children}) => (
  <text x={x} y={y} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={800} fontSize={size} fill={fill}>{children}</text>
);
const Brand: React.FC<{p?: number}> = ({p = 1}) => (
  <Pill top={190} bg={NAVY} color="#fff" size={44} p={p}><span style={{direction: 'ltr', display: 'inline-block'}}>TheSpin<span style={{color: ORANGE}}>Gage</span></span></Pill>
);

const Scan = ({sc, t}: P) => {
  const done = pop(t, 1.05);
  const line = Math.sin(t * 4) * 150;
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Phone y={1100} p={0.6 + 0.4 * pop(t, 0.05)}>
          <rect x={-240} y={-300} width={480} height={640} rx={36} fill="#2b2e52" />
          <QR x={0} y={20} size={240} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <path key={`${a}${b}`} d={`M${a * 190} ${20 + b * 130} V${20 + b * 190} H${a * 130}`} fill="none" stroke={done > 0 ? GREEN : ORANGE} strokeWidth={18} strokeLinecap="round" />)}
          {t < 1.05 ? <rect x={-180} y={20 + line} width={360} height={10} rx={5} fill={ORANGE} /> : null}
          {done > 0 ? (
            <g transform={`translate(0 20) scale(${done})`}>
              <circle r={110} fill={GREEN} />
              <path d="M-48 4 L-12 40 L52 -34" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
        </Phone>
      </Layer>
      <Brand p={pop(t, 0.1)} />
      <Line sc={sc} t={t} top={340} size={80} />
    </>
  );
};

const WheelScene = ({sc, t}: P) => {
  const spin = prog(t, 0.1, 2.0);
  const stuck = at(sc, 6.2);
  const angle = 22.5 + 360 * 3 * (1 - Math.pow(1 - spin, 3)) + (t > stuck ? Math.sin((t - stuck) * 22) * 4 : 0);
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Wheel x={540} y={1060} r={350} angle={angle} />
        <path d="M504 640 H576 L540 728 Z" fill={RED} stroke="#fff" strokeWidth={8} />
      </Layer>
      <Brand />
      <Line sc={sc} t={t} top={330} size={72} />
    </>
  );
};

const Again = ({sc, t}: P) => {
  const spin = t * 900;
  return (
    <>
      <Bg t={t} heat={0.2} />
      <Layer>
        <Wheel x={300} y={1250} r={240} angle={spin} />
        <path d="M276 1000 H324 L300 1058 Z" fill={RED} stroke="#fff" strokeWidth={6} />
      </Layer>
      <Cafe t={t} zoom={1} oy={900}>
        <Sam x={800} t={t} armL={150 + Math.sin(t * 17) * 25} armR={-150 - Math.cos(t * 15) * 25} wild={1} />
      </Cafe>
      <Bubble sc={sc} t={t} name="السماوي" tone={SAM} size={80} />
    </>
  );
};

const Calendar: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => (
  <g transform={`translate(${x} ${y}) scale(${p})`} opacity={clamp(p)}>
    <rect x={-130} y={-120} width={260} height={250} rx={30} fill="#000" opacity={0.12} transform="translate(0 10)" />
    <rect x={-130} y={-120} width={260} height={250} rx={30} fill="#fff" stroke={NAVY} strokeWidth={8} />
    <rect x={-130} y={-120} width={260} height={70} rx={30} fill={PURPLE} />
    <path d="M-60 -48 V-140 M60 -48 V-140" stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
    <path d="M-50 10 H50 M-50 55 H0" stroke={GREY} strokeWidth={14} strokeLinecap="round" />
    <path d="M30 70 L60 100 L110 30" fill="none" stroke={GREEN} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Next = ({sc, t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t} zoom={1.03} oy={900}>
      <Matti x={290} t={t} armL={34} armR={-34} />
      <Table x={560} />
      <Sam x={830} t={t} headDown={12} armL={8} armR={-8} />
    </Cafe>
    <Layer><Calendar x={540} y={1060} p={pop(t, at(sc, 3.12))} /></Layer>
    <Bubble sc={sc} t={t} name="سي المعطي" tone={PURPLE} size={80} />
  </>
);

const When = ({sc, t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t} zoom={1.05} oy={900}>
      <Matti x={290} t={t} armL={8} armR={-8} />
      <Sam x={800} t={t} headDown={6} armL={-30} armR={30} />
    </Cafe>
    <Bubble sc={sc} t={t} name="السماوي" tone={SAM} size={88} />
  </>
);

const Leave = ({t}: P) => {
  const x = mix(560, 1350, ease(prog(t, 0.5, 2.4)));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t}>
        <Matti x={290} t={t} armL={8} armR={-8} />
        <Table x={640} />
        <Sam x={x} t={t} walk={t > 0.5 && t < 2.4 ? 1 : 0} hold="cup" />
      </Cafe>
      <Pill top={260} size={72} p={pop(t, 0.8)}>غادي يرجع...</Pill>
    </>
  );
};

const OrClient = ({sc, t}: P) => {
  const x = mix(1350, 800, ease(prog(t, 0, 1.1)));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t}>
        <Matti x={290} t={t} armL={8} armR={-8} />
        <Table x={640} />
        <Sam x={x} t={t} walk={x > 805 ? 1 : 0} hold="cup" />
      </Cafe>
      <Line sc={sc} t={t} top={230} size={90} />
    </>
  );
};

const Brand2 = ({sc, t}: P) => <Scan sc={sc} t={t + 0.0} />;

const Cta = ({sc, t}: P) => (
  <>
    <AbsoluteFill style={{background: NAVY}} />
    <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 250, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 112, color: '#fff', transform: `scale(${pop(t, 0.05)})`}}>TheSpin<span style={{color: ORANGE}}>Gage</span></div>
    <Line sc={sc} t={t} color="#fff" top={470} size={92} />
    <Layer>
      <QrCard x={540} y={930} s={1.15 * pop(t, 0.3)} />
      <g transform={`translate(540 ${1270 + Math.abs(Math.sin(t * 4)) * 30})`} opacity={prog(t, 0.8, 1.1)}>
        <path d="M0 0 V90 M-44 48 L0 94 L44 48" fill="none" stroke={ORANGE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Layer>
    <Pill top={1440} size={54} p={pop(t, 1.0)}><span style={{direction: 'ltr'}}>thespingage.com</span></Pill>
  </>
);

const VIEWS: Record<string, React.FC<P>> = {hook: Hook, eye: Eye, gone: Gone, first: First, scan: Scan, wheel: WheelScene, again: Again, next: Next, when: When, leave: Leave, orclient: OrClient, brand: Brand2, cta: Cta};
const VOICE: Record<string, string> = {n: 'narrator', s: 'sammawi', m: 'maati'};
const CUT = ['first', 'again', 'next', 'when'];
const Scene: React.FC<{sc: S}> = ({sc}) => {
  const f = useCurrentFrame();
  const View = VIEWS[sc.id];
  const inP = sc.from === 0 || CUT.includes(sc.id) ? 1 : ease(prog(f, 0, 7));
  return (
    <AbsoluteFill style={{opacity: inP, transform: `scale(${1 + (1 - inP) * 0.05})`}}>
      <View sc={sc} t={f / FPS} />
    </AbsoluteFill>
  );
};

export const Reel03Sammawi: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: CREAM}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.frames + (sc.from + sc.frames < acc ? 7 : 0)} name={sc.id}>
          <Scene sc={sc} />
        </Sequence>
      ))}
      {SCENES.filter((s) => s.v).map((s) => (
        <Sequence key={'v' + s.id} from={s.from + Math.round((s.lead ?? 0) * FPS)} durationInFrames={Math.round(((s.b ?? 0) - (s.a ?? 0)) * FPS)} name={'voice-' + s.id}>
          <Audio src={staticFile(`reel03/${VOICE[s.v as string]}.mp3`)} trimBefore={Math.round((s.a ?? 0) * FPS)} trimAfter={Math.round((s.b ?? 0) * FPS)} />
        </Sequence>
      ))}
      <Audio src={staticFile('reel03/sfx.wav')} />
    </AbsoluteFill>
  );
};
