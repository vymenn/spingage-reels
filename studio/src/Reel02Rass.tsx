import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';
import timing from './reel02/timing.json';
import {Confetti, Cup, Gift, Layer, Person, QR, Wheel, clamp, ease, mix, pop, prog} from './cafe/art';

const NAVY = '#15172e';
const ORANGE = '#F58220';
const PURPLE = '#8B5CF6';
const CREAM = '#FBF5EC';
const RED = '#C9372C';
const GREEN = '#22A06B';
const GOLD = '#FFC94D';
const TEAL = '#1F9BB5';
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
export const REEL02_FRAMES = acc;

/* word times are seconds inside each voice file */
type W = [string, number];
const WORDS: Record<string, W[]> = {
  bill: [['خويا', 0.08], ['الحساب!', 0.4]],
  charger: [['خويا', 2.64], ['الشارجور!', 2.92]],
  match: [['خويا', 5.04], ['بدل', 5.44], ['الماتش!', 5.84]],
  down: [['واخا...', 0.8], ['ولكن', 2.4], ['هبط.', 2.88]],
  notthis: [['المشكل', 3.55], ['ماشي', 4.4], ['هو', 4.76], ['لي', 4.92], ['كيصدعك.', 5.04]],
  quiet: [['المشكل', 6.08], ['هو', 6.88], ['لي', 7.12], ['كيخلص،', 7.28], ['يسكت،', 8.16], ['وما', 8.96], ['يرجعش،', 9.2]],
  nonum: [['وانت', 9.88], ['ما', 10.48], ['عندك', 10.6], ['حتى', 10.96], ['نمرة', 11.32], ['ديالو.', 11.6]],
  scan: [['بـ', 12.55], ['TheSpinGage', 12.6], ['كيسكاني،', 13.44]],
  wheel: [['كيلعب،', 14.32]],
  data: [['والمعلومات', 15.0], ['ديالو،', 15.6], ['بالموافقة', 16.24], ['ديالو،', 17.04], ['كتبقى', 17.64], ['عندك.', 17.96]],
  cta: [['دخل', 18.8], ['للرابط', 19.12], ['فالبيو.', 19.56]],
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
const Hook = ({t}: P) => {
  const drop = prog(t, 0.55, 1.15);
  const land = prog(t, 1.15, 1.45);
  const squash = Math.sin(land * Math.PI) * 26;
  return (
    <>
      <Bg t={t} heat={prog(t, 1.1, 1.4)} />
      <Cafe t={t} zoom={1 + t * 0.012}>
        <Matti x={540} t={t} headDown={prog(t, 1.15, 1.4) * 6} armL={8 + prog(t, 1.2, 1.5) * 30} armR={-8 - prog(t, 1.2, 1.5) * 30} />
        <Tiny x={mix(760, 540, drop)} y={mix(560, HEAD + 14, drop * drop) + squash} t={t} wild={prog(t, 1.5, 1.8)} />
        {t > 1.15 ? <Sweat x={540} y={HEAD + 70} t={t} /> : null}
      </Cafe>
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 200, direction: 'rtl', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 82, lineHeight: 1.75, color: NAVY, transform: `scale(${1 + 0.05 * (1 - prog(t, 0, 0.35))})`}}>
        ملي الكليان<br /><span style={{color: '#fff', background: RED, padding: '0 26px 10px', borderRadius: 24, whiteSpace: 'nowrap'}}>كيطلع ليك فالراس...</span>
      </div>
    </>
  );
};

const OnHead = ({sc, t, kind, zoom, heat, size}: P & {kind: 'bill' | 'charger' | 'tv'; zoom: number; heat: number; size?: number}) => {
  const wild = talking(sc, t) ? 1 : 0.2;
  const sink = sc.id === 'match' ? 6 : 0;
  return (
    <>
      <Bg t={t} heat={heat} />
      <Cafe t={t} zoom={zoom} oy={900}>
        <Matti x={540} t={t} headDown={kind === 'tv' ? 10 : kind === 'charger' ? -7 : 5} lean={sink * 0.6} armL={30} armR={-30} />
        <Tiny x={540} y={HEAD + 14} t={t} wild={wild} />
        <Sweat x={540} y={HEAD + 80} t={t} />
        <Ask x={kind === 'charger' ? 250 : 830} y={720} t={t} p={pop(t, (sc.lead ?? 0) + 0.25)} kind={kind} />
      </Cafe>
      <Bubble sc={sc} t={t} name="الكليان" tone={RED} size={size} />
    </>
  );
};
const Bill = (p: P) => <OnHead {...p} kind="bill" zoom={1.02} heat={0.4} />;
const Charger = (p: P) => <OnHead {...p} kind="charger" zoom={1.05} heat={0.7} />;
const Match = (p: P) => <OnHead {...p} kind="tv" zoom={1.06} heat={1} size={66} />;

const Down = ({sc, t}: P) => {
  const point = ease(prog(t, at(sc, 2.5), at(sc, 2.9)));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t * 0.4} zoom={mix(1.02, 1.1, ease(prog(t, 0, 3.5)))} oy={900}>
        <Matti x={540} t={t * 0.3} headDown={mix(10, 0, point)} armL={8} armR={mix(-8, -32, point)} />
        <Tiny x={540} y={HEAD + 14} t={t} wild={t > at(sc, 3.6) ? 0 : 0.05} />
        <g opacity={point} transform={`translate(790 ${1000 + Math.abs(Math.sin(t * 5)) * 36})`}>
          <path d="M0 0 V160 M-58 100 L0 164 L58 100" fill="none" stroke={ORANGE} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Cafe>
      <Bubble sc={sc} t={t} name="سي المعطي" tone={PURPLE} />
    </>
  );
};

const Jump = ({t}: P) => {
  const j = prog(t, 0.15, 0.85);
  const go = prog(t, 1.0, 2.2);
  const x = j < 1 ? mix(540, 800, j) : mix(800, 1280, go);
  const y = j < 1 ? mix(HEAD + 14, MY, j * j) - Math.sin(j * Math.PI) * 180 : MY;
  return (
    <>
      <Bg t={t} />
      <Cafe t={t}>
        <Matti x={430} t={t} armL={8} armR={-8} />
        <Tiny x={x} y={y} t={t} walk={go > 0 ? 1 : 0} />
      </Cafe>
      <Pill top={260} size={72} p={pop(t, 0.9)}>هبط... وارتاح؟</Pill>
    </>
  );
};

const NotThis = ({sc, t}: P) => {
  const x = pop(t, at(sc, 4.4));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t} zoom={1.03}>
        <Matti x={360} t={t} armL={mix(8, 24, x)} armR={mix(-8, -40, x)} />
        <Tiny x={760} y={MY} s={0.72} t={t} wild={0.55} />
        <g transform={`translate(760 1170) scale(${x})`} opacity={clamp(x)}>
          <path d="M-130 -130 L130 130 M130 -130 L-130 130" stroke={NAVY} strokeWidth={34} strokeLinecap="round" opacity={0.88} />
        </g>
      </Cafe>
      <Line sc={sc} t={t} />
    </>
  );
};

const Coins: React.FC<{t: number; start: number}> = ({t, start}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const q = prog(t, start + i * 0.14, start + i * 0.14 + 0.45);
      return q > 0 ? <g key={i} transform={`translate(${mix(760, 520 + i * 26, q)} ${mix(1180, 1368 - i * 8, q) - Math.sin(q * Math.PI) * 150})`}><circle r={30} fill={GOLD} stroke="#B98A1E" strokeWidth={7} /><circle r={12} fill="none" stroke="#B98A1E" strokeWidth={5} /></g> : null;
    })}
  </g>
);

const Quiet = ({sc, t}: P) => {
  const leave = prog(t, at(sc, 8.9), at(sc, 8.9) + 1.5);
  const gone = prog(t, at(sc, 9.2), at(sc, 9.7));
  return (
    <>
      <Bg t={t} grey={gone} />
      <Cafe t={t} zoom={1.03}>
        <Matti x={270} t={t} />
        <Table x={540} />
        <Cup x={450} y={1372} s={0.7} t={t} />
        <Coins t={t} start={at(sc, 7.28)} />
        <Person x={mix(790, 1300, leave)} y={MY} s={1.2} t={t} body={TEAL} legs="#25364a" hair="short" walk={leave > 0 && leave < 1 ? 1 : 0} />
        {t > at(sc, 8.16) && leave < 0.15 ? (
          <g transform={`translate(790 800) scale(${pop(t, at(sc, 8.16))})`}>
            <rect x={-92} y={-52} width={184} height={104} rx={52} fill="#fff" />
            {[-40, 0, 40].map((d) => <circle key={d} cx={d} cy={0} r={13} fill={GREY} />)}
          </g>
        ) : null}
      </Cafe>
      <Line sc={sc} t={t} />
      <Pill top={540} bg={NAVY} color="#fff" size={46} p={pop(t, at(sc, 9.2) + 0.3)}>مشى... وما رجعش</Pill>
    </>
  );
};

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

const NoNum = ({sc, t}: P) => (
  <>
    <Bg t={t} grey={1} />
    <Layer>
      <Phone p={0.7 + 0.3 * pop(t, 0.05)}>
        <Txt y={-320} size={50}>نمر الكليان</Txt>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-220} y={-250 + i * 130} width={440} height={100} rx={28} fill="none" stroke="#d5d5de" strokeWidth={6} strokeDasharray="18 16" />)}
        <g transform={`translate(0 20) scale(${pop(t, at(sc, 10.96))})`}>
          <circle r={120} fill={RED} />
          <Txt y={48} size={150} fill="#fff">0</Txt>
        </g>
        <Txt y={390} size={46} fill={GREY}>اللائحة خاوية</Txt>
      </Phone>
    </Layer>
    <Line sc={sc} t={t} />
  </>
);

const Brand: React.FC<{p?: number}> = ({p = 1}) => (
  <Pill top={190} bg={NAVY} color="#fff" size={44} p={p}><span style={{direction: 'ltr', display: 'inline-block'}}>TheSpin<span style={{color: ORANGE}}>Gage</span></span></Pill>
);

const Scan = ({sc, t}: P) => {
  const done = pop(t, 1.5);
  const line = Math.sin(t * 4) * 150;
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Phone y={1100} p={0.6 + 0.4 * pop(t, 0.05)}>
          <rect x={-240} y={-300} width={480} height={640} rx={36} fill="#2b2e52" />
          <QR x={0} y={20} size={240} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <path key={`${a}${b}`} d={`M${a * 190} ${20 + b * 130} V${20 + b * 190} H${a * 130}`} fill="none" stroke={done > 0 ? GREEN : ORANGE} strokeWidth={18} strokeLinecap="round" />)}
          {t < 1.5 ? <rect x={-180} y={20 + line} width={360} height={10} rx={5} fill={ORANGE} /> : null}
          {done > 0 ? (
            <g transform={`translate(0 20) scale(${done})`}>
              <circle r={110} fill={GREEN} />
              <path d="M-48 4 L-12 40 L52 -34" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
        </Phone>
      </Layer>
      <Brand p={pop(t, 0.1)} />
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 340}}>
        <Pill top={0} size={70} p={pop(t, at(sc, 13.44))}>كيسكاني</Pill>
      </div>
    </>
  );
};

const WheelScene = ({sc, t}: P) => {
  const spin = prog(t, 0.2, 2.4);
  const angle = 22.5 + 360 * 4 * (1 - Math.pow(1 - spin, 3));
  const win = pop(t, 2.5);
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Wheel x={540} y={1050} r={350} angle={angle} />
        <path d="M504 630 H576 L540 718 Z" fill={RED} stroke="#fff" strokeWidth={8} />
        {win > 0 ? (
          <g>
            <rect x={-60} y={0} width={1200} height={1920} fill={NAVY} opacity={0.55 * clamp(win)} />
            <g transform={`translate(540 1050) scale(${win})`}>
              <rect x={-330} y={-300} width={660} height={600} rx={60} fill="#fff" />
              <Gift x={0} y={-40} s={1.3} open={ease(prog(t, 2.6, 3.0))} />
              <Txt y={210} size={110}>ربح!</Txt>
            </g>
          </g>
        ) : null}
        <Confetti t={t} at={2.5} />
      </Layer>
      <Brand />
      <Pill top={330} size={80} p={pop(t, at(sc, 14.32) - 0.08)}>كيلعب</Pill>
    </>
  );
};

/* illustrative rows, masked on purpose */
const ROWS: [string, string][] = [['كليان 1', '06 •• •• •• 12'], ['كليان 2', '06 •• •• •• 47'], ['كليان 3', '07 •• •• •• 03'], ['كليان 4', '06 •• •• •• 85']];
const Data = ({sc, t}: P) => {
  const tick = pop(t, at(sc, 16.24));
  const first = at(sc, 17.0);
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Phone y={1100} p={0.7 + 0.3 * pop(t, 0.05)}>
          <Txt y={-325} size={50}>لائحة الكليان</Txt>
          <g>
            <rect x={-230} y={-290} width={460} height={92} rx={28} fill={tick > 0 ? '#E6F6EE' : '#F2F2F6'} />
            <rect x={130} y={-270} width={52} height={52} rx={12} fill={tick > 0 ? GREEN : '#fff'} stroke={GREEN} strokeWidth={6} />
            {tick > 0 ? <path d="M142 -245 L153 -232 L172 -258" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
            <Txt x={-45} y={-230} size={44}>موافق</Txt>
          </g>
          {ROWS.map(([n, num], i) => {
            const p = pop(t, first + i * 0.45);
            const y = -170 + i * 135;
            return (
              <g key={n} opacity={clamp(p)} transform={`translate(${(1 - p) * 120} 0)`}>
                <rect x={-230} y={y} width={460} height={115} rx={30} fill="#F6F1EA" />
                <circle cx={168} cy={y + 57} r={40} fill={[PURPLE, ORANGE, TEAL, GREEN][i]} />
                <circle cx={168} cy={y + 46} r={13} fill="#fff" />
                <path d={`M146 ${y + 84} Q168 ${y + 48} 190 ${y + 84} Z`} fill="#fff" />
                <Txt x={20} y={y + 52} size={34}>{n}</Txt>
                <text x={20} y={y + 94} textAnchor="middle" direction="ltr" fontFamily={FONT} fontWeight={600} fontSize={32} fill={GREY}>{num}</text>
              </g>
            );
          })}
          <Txt y={430} size={30} fill={GREY}>مثال توضيحي</Txt>
        </Phone>
      </Layer>
      <Line sc={sc} t={t} top={235} size={68} />
    </>
  );
};

const QrCard: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill="#000" opacity={0.14} transform="translate(0 14)" />
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill={ORANGE} />
    <QR x={0} y={-30} size={200} />
    <Txt y={182} size={52} fill="#fff">سكاني ولعب</Txt>
  </g>
);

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

const VIEWS: Record<string, React.FC<P>> = {hook: Hook, bill: Bill, charger: Charger, match: Match, down: Down, jump: Jump, notthis: NotThis, quiet: Quiet, nonum: NoNum, scan: Scan, wheel: WheelScene, data: Data, cta: Cta};
const VOICE: Record<string, string> = {n: 'narrator', c: 'client', m: 'maati'};
/* hard cuts between the three shouts so the character does not ghost */
const CUT = ['charger', 'match', 'down', 'jump'];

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

export const Reel02Rass: React.FC = () => {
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
          <Audio src={staticFile(`reel02/${VOICE[s.v as string]}.mp3`)} trimBefore={Math.round((s.a ?? 0) * FPS)} trimAfter={Math.round((s.b ?? 0) * FPS)} />
        </Sequence>
      ))}
      <Audio src={staticFile('reel02/sfx.wav')} />
    </AbsoluteFill>
  );
};
