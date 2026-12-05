import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';
import timing from './reel01/timing.json';
import {Confetti, Cup, Layer, Person, QR, Wheel, clamp, ease, mix, pop, prog} from './cafe/art';

/* Set to true once public/reel01/zaafan.mp3 and narrator.mp3 exist */
const HAS_VOICE = true;

const NAVY = '#15172e';
const ORANGE = '#F58220';
const PURPLE = '#8B5CF6';
const CREAM = '#FBF5EC';
const RED = '#C9372C';
const GREEN = '#22A06B';
const GOLD = '#FFC94D';
const FONT = 'CairoSG, sans-serif';

type S = {id: string; v?: string; a?: number; b?: number; lead?: number; len: number; from: number; frames: number};
let acc = 0;
const SCENES: S[] = (timing.scenes as Omit<S, 'from' | 'frames'>[]).map((s) => {
  const frames = Math.round(s.len * FPS);
  const r = {...s, from: acc, frames};
  acc += frames;
  return r;
});
export const REEL01_FRAMES = acc;

/* word times are seconds inside each voice file */
type W = [string, number];
const WORDS: Record<string, W[]> = {
  hook: [['عندك', 0], ['شي', 0.4], ['كليان', 0.52], ['عمرو', 1.12], ['ما', 1.4], ['عجبو', 1.52], ['الحال؟', 1.8]],
  hot: [['القهوة', 0.21], ['سخونة', 0.56], ['بزاف!', 1.0]],
  cold: [['دابا', 3.35], ['باردة!', 3.68]],
  all: [['الكرسي', 5.52], ['قاصح،', 6.16], ['الويفي', 6.8], ['تقيل،', 7.32], ['والشمس', 7.92], ['فعيني!', 8.4]],
  but: [['ولكن...', 10.21], ['غدا', 11.28], ['نجي', 11.64], ['ناخدها.', 11.84]],
  back: [['حتى', 3.36], ['الزعفان', 3.68], ['كيرجع...', 4.24], ['إلا', 5.28], ['عندو', 5.56], ['علاش.', 5.84]],
  brand: [['سكان،', 8.0], ['لعب،', 8.8], ['ورجع.', 9.4]],
  cta: [['دخل', 10.16], ['للرابط', 10.48], ['فالبيو.', 10.92]],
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

/* word-by-word line; speaker "z" gets a shouting bubble */
const Line: React.FC<P & {who?: 'z' | 'n'; color?: string; top?: number; size?: number}> = ({sc, t, who = 'n', color = NAVY, top = 235, size = 74}) => {
  const words = (
    <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.38}}>
      {(WORDS[sc.id] ?? []).map(([word, w], i) => {
        const p = pop(t, at(sc, w) - 0.08, 0.28);
        return <span key={i} style={{display: 'inline-block', unicodeBidi: 'isolate', opacity: clamp(p), transform: `translateY(${(1 - p) * 30}px)`, color: who === 'z' ? RED : color}}>{word}</span>;
      })}
    </div>
  );
  if (who !== 'z') return <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top}}>{words}</div>;
  const p = pop(t, (sc.lead ?? 0) - 0.12, 0.3);
  const shake = talking(sc, t) ? Math.sin(t * 46) * 3 : 0;
  return (
    <>
      <Pill top={top} bg={RED} color="#fff" size={40} p={p}>الزعفان</Pill>
      <div style={{position: 'absolute', left: SAFE_LEFT + 20, width: SAFE_WIDTH - 40, top: top + 112, minHeight: 130, padding: '14px 20px 24px', boxSizing: 'border-box', borderRadius: 48, background: '#fff', border: `8px solid ${RED}`, boxShadow: '0 22px 50px rgba(120,20,10,.2)', opacity: clamp(p), transform: `translateX(${shake}px) scale(${p})`}}>{words}</div>
    </>
  );
};

const Bg: React.FC<{t: number; heat?: number; day?: boolean}> = ({t, heat = 0, day}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: day ? 'linear-gradient(180deg,#FFF7E8,#FFE7C2)' : `linear-gradient(180deg,${CREAM},#F3E3CF)`}} />
    <AbsoluteFill style={{background: RED, opacity: heat * 0.16}} />
    <div style={{position: 'absolute', left: -220 + Math.sin(t * 0.6) * 30, top: 300, width: 640, height: 640, borderRadius: 999, background: ORANGE, opacity: 0.07}} />
  </AbsoluteFill>
);

const Cafe: React.FC<{t: number; zoom?: number; ox?: number; oy?: number; sun?: number; children?: React.ReactNode}> = ({t, zoom = 1, ox = 540, oy = 1200, sun = 0, children}) => (
  <Layer style={{transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px`}}>
    {/* window */}
    <rect x={150} y={640} width={340} height={430} rx={34} fill="#fff" />
    <rect x={168} y={658} width={304} height={394} rx={22} fill="#BFE3F0" />
    <circle cx={390} cy={740} r={46 + sun * 40} fill={GOLD} />
    <path d="M320 660 V1052 M168 856 H472" stroke="#fff" strokeWidth={14} />
    {/* shelf */}
    <rect x={600} y={780} width={340} height={20} rx={10} fill="#8A5A3B" />
    {[640, 720, 800, 880].map((x, i) => <path key={x} d={`M${x - 24} ${730 - (i % 2) * 14} h48 l-8 ${50 + (i % 2) * 14} h-32 Z`} fill={[ORANGE, PURPLE, NAVY, ORANGE][i]} />)}
    {/* lamps */}
    {[50, 1030].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(t * 1.3 + i) * 2.5} ${x} 0)`}>
        <line x1={x} y1={0} x2={x} y2={530} stroke={NAVY} strokeWidth={5} />
        <path d={`M${x - 58} 590 Q${x - 54} 524 ${x} 524 Q${x + 54} 524 ${x + 58} 590 Z`} fill={NAVY} />
        <circle cx={x} cy={600} r={18} fill={GOLD} />
      </g>
    ))}
    <rect x={-300} y={1500} width={1700} height={700} fill="#C98F62" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 160 - 300} y={1500} width={80} height={700} fill="#fff" opacity={0.08} />)}
    {children}
  </Layer>
);

const Table: React.FC<{x?: number}> = ({x = 540}) => (
  <g transform={`translate(${x} 1500)`}>
    <ellipse cx={0} cy={6} rx={120} ry={22} fill="#000" opacity={0.14} />
    <rect x={-13} y={-200} width={26} height={196} fill={NAVY} />
    <ellipse cx={0} cy={-4} rx={80} ry={16} fill={NAVY} />
    <ellipse cx={0} cy={-206} rx={150} ry={34} fill="#8A5A3B" />
    <ellipse cx={0} cy={-216} rx={150} ry={34} fill="#A8714B" />
  </g>
);

const Matti: React.FC<{x: number; t: number; armR?: number; bendR?: number; armL?: number; walk?: number; lean?: number}> = ({x, t, ...r}) => (
  <Person x={x} y={1510} s={1.12} t={t} body={PURPLE} apron={NAVY} {...r} />
);

/* mood symbol above Zaafan (he has no face) */
const Mood: React.FC<{x: number; y: number; t: number; kind: 'angry' | 'happy' | 'dots' | 'what'; p?: number}> = ({x, y, t, kind, p = 1}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 5) * 6}) scale(${p})`} opacity={clamp(p)}>
    <circle r={66} fill={kind === 'angry' ? RED : kind === 'happy' ? GREEN : '#fff'} />
    <path d="M-24 52 L-46 96 L10 62 Z" fill={kind === 'angry' ? RED : kind === 'happy' ? GREEN : '#fff'} />
    {kind === 'angry' ? <path d="M-34 -12 Q-12 -12 -12 -34 M12 -34 Q12 -12 34 -12 M34 12 Q12 12 12 34 M-12 34 Q-12 12 -34 12" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" /> : null}
    {kind === 'happy' ? (
      <g stroke="#fff" strokeWidth={11} strokeLinecap="round" fill="none">
        <path d="M-32 6 Q0 44 32 6" />
        <path d="M-22 -20 v-6 M22 -20 v-6" />
      </g>
    ) : null}
    {kind === 'dots' ? [-28, 0, 28].map((dx, i) => <circle key={dx} cx={dx} cy={0} r={10} fill={NAVY} opacity={(t * 2.4) % 3 > i ? 1 : 0.15} />) : null}
    {kind === 'what' ? <text x={0} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={84} fill={NAVY}>?</text> : null}
  </g>
);

const Zaafan: React.FC<{x: number; t: number; mad?: number; mood?: 'angry' | 'happy' | 'dots' | 'what' | null; moodP?: number; walk?: number; armL?: number; armR?: number; bendR?: number; hold?: 'phone' | 'cup' | null; s?: number}> = ({x, t, mad = 0, mood = 'angry', moodP = 1, s = 1.12, armL = 8, armR = -8, ...r}) => {
  const j = mad * Math.sin(t * 38) * 7;
  return (
    <g>
      <Person x={x + j} y={1510} s={s} t={t} body={RED} legs="#3A2A24" hair="none" armL={armL + mad * (70 + Math.sin(t * 17) * 40)} armR={armR - mad * (70 + Math.cos(t * 15) * 40)} lean={mad * Math.sin(t * 9) * 4} {...r} />
      {mad > 0.3 ? [-1, 1].map((d) => {
        const q = (t * 1.8 + (d > 0 ? 0.5 : 0)) % 1;
        return <circle key={d} cx={x + d * (80 + q * 50)} cy={1510 - s * 560 - q * 70} r={14 + q * 20} fill="#fff" opacity={(1 - q) * mad} />;
      }) : null}
      {mood ? <Mood x={x + 70} y={1510 - s * 596 - 100} t={t} kind={mood} p={moodP} /> : null}
    </g>
  );
};

/* ---------- scenes ---------- */
const Hook = ({sc, t}: P) => {
  const e = ease(prog(t, 0, 1.6));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t} zoom={1 + t * 0.012}>
        <Matti x={320} t={t} armL={14} armR={-14} />
        <Table />
        <Zaafan x={mix(1250, 760, e)} t={t} walk={e < 1 ? 1 : 0} mad={prog(t, 1.7, 2.1) * 0.5} moodP={pop(t, 1.0)} />
      </Cafe>
      {/* hook is readable from the first frame */}
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 225, direction: 'rtl', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, lineHeight: 1.5, color: NAVY, transform: `scale(${1 + 0.05 * (1 - prog(t, 0, 0.35))})`}}>
        عندك شي كليان<br /><span style={{color: '#fff', background: RED, padding: '0 26px 10px', borderRadius: 24, whiteSpace: 'nowrap'}}>عمرو ما عجبو الحال؟</span>
      </div>
    </>
  );
};

const Hot = ({sc, t}: P) => {
  const serve = ease(prog(t, 0.1, 0.8));
  const mad = talking(sc, t) ? 1 : prog(t, 1.0, 1.1) * 0.35;
  return (
    <>
      <Bg t={t} heat={prog(t, 1.0, 1.4)} />
      <Cafe t={t} zoom={mix(1.04, 1.14, ease(prog(t, 0.9, 1.3)))} ox={640}>
        <Matti x={300} t={t} armR={mix(-8, -80, Math.sin(prog(t, 0.1, 1.1) * Math.PI))} />
        <Table />
        <Zaafan x={760} t={t} mad={mad} />
        <Cup x={mix(380, 540, serve)} y={1272} s={0.95} t={t * 2} />
      </Cafe>
      <Line sc={sc} t={t} who="z" />
    </>
  );
};

const Cold = ({sc, t}: P) => {
  const blow = prog(t, 0.2, 0.5) * (1 - prog(t, 1.8, 2.0));
  const ice = pop(t, 1.6);
  const mad = talking(sc, t) ? 1 : 0.15;
  return (
    <>
      <Bg t={t} heat={prog(t, 2.2, 2.5)} />
      <Cafe t={t} zoom={1.06}>
        <Matti x={310} t={t} lean={blow * 9} armR={mix(-8, -70 + Math.sin(t * 22) * 30, blow)} />
        <Table />
        <Zaafan x={760} t={t} mad={mad} mood={t < 2.1 ? 'dots' : 'angry'} />
        <Cup x={540} y={1272} s={0.95} t={t * (t < 1.4 ? 2 : 0.02)} />
        {blow > 0 ? [0, 1, 2].map((i) => {
          const q = (t * 2.2 + i / 3) % 1;
          return <path key={i} d={`M${400 + q * 110} ${1080 + i * 40 + q * 60} q30 -14 60 0`} fill="none" stroke="#9fc4d6" strokeWidth={10} strokeLinecap="round" opacity={Math.sin(q * Math.PI) * blow} />;
        }) : null}
        {ice > 0 ? (
          <g transform={`translate(540 1130) scale(${ice})`}>
            <rect x={-62} y={-36} width={62} height={62} rx={12} fill="#CBEBF7" stroke="#6FB6D6" strokeWidth={6} transform="rotate(-14)" />
            <rect x={6} y={-58} width={52} height={52} rx={10} fill="#E2F5FC" stroke="#6FB6D6" strokeWidth={6} transform="rotate(18)" />
          </g>
        ) : null}
      </Cafe>
      <Line sc={sc} t={t} who="z" />
    </>
  );
};

const Badge: React.FC<{x: number; y: number; p: number; t: number; children: React.ReactNode}> = ({x, y, p, t, children}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 4 + x) * 8}) scale(${p})`} opacity={clamp(p)}>
    <circle r={86} fill="#000" opacity={0.1} cy={10} />
    <circle r={86} fill="#fff" stroke={RED} strokeWidth={9} />
    {children}
  </g>
);

const All = ({sc, t}: P) => (
  <>
    <Bg t={t} heat={1} />
    <Cafe t={t} sun={pop(t, at(sc, 7.92))} zoom={1 + prog(t, 0, 4.2) * 0.07} ox={700}>
      <Matti x={290} t={t} armL={30} armR={-30} lean={-prog(t, 1, 4) * 7} />
      <Table />
      <Zaafan x={760} t={t} mad={talking(sc, t) ? 1 : 0.4} mood={null} />
      <Badge x={250} y={735} t={t} p={pop(t, at(sc, 5.52))}>
        <path d="M-34 -48 V46 M-34 6 H34 V46 M-34 -48 H-18 V6" fill="none" stroke={NAVY} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      </Badge>
      <Badge x={540} y={720} t={t} p={pop(t, at(sc, 6.8))}>
        <g fill="none" stroke={NAVY} strokeWidth={12} strokeLinecap="round">
          <path d="M-54 -12 Q0 -62 54 -12" opacity={0.2} />
          <path d="M-34 12 Q0 -20 34 12" opacity={0.2} />
        </g>
        <circle cx={0} cy={40} r={11} fill={NAVY} />
      </Badge>
      <Badge x={830} y={735} t={t} p={pop(t, at(sc, 7.92))}>
        <circle r={32} fill={GOLD} />
        {Array.from({length: 8}).map((_, i) => <line key={i} x1={0} y1={-46} x2={0} y2={-66} stroke={ORANGE} strokeWidth={11} strokeLinecap="round" transform={`rotate(${i * 45 + t * 30})`} />)}
      </Badge>
    </Cafe>
    <Line sc={sc} t={t} who="z" size={60} />
  </>
);

const QrCard: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill="#000" opacity={0.14} transform="translate(0 14)" />
    <rect x={-160} y={-190} width={320} height={420} rx={36} fill={ORANGE} />
    <QR x={0} y={-30} size={200} />
    <text x={0} y={182} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={800} fontSize={52} fill="#fff">سكاني ولعب</text>
  </g>
);

const Flyer = ({sc, t}: P) => {
  const slide = ease(prog(t, 0.2, 1.0));
  return (
    <>
      <Bg t={t} />
      <Cafe t={t} zoom={1.05}>
        <Matti x={300} t={t} armR={mix(-8, -100, slide)} />
        <Table />
        <Zaafan x={780} t={t} mood={t < 1.4 ? 'angry' : 'what'} />
        <QrCard x={mix(380, 540, slide)} y={mix(1200, 880, slide)} s={mix(0.25, 0.9, slide)} rot={mix(-30, Math.sin(t * 2) * 3, slide)} />
      </Cafe>
      <Pill top={225} bg={PURPLE} color="#fff" size={40} p={pop(t, 0.5)}>سي المعطي</Pill>
      <Pill top={340} size={84} p={pop(t, 0.9)}>وهادي؟</Pill>
    </>
  );
};

const Phone: React.FC<{y: number; p: number; children: React.ReactNode}> = ({y, p, children}) => (
  <g transform={`translate(540 ${y}) scale(${p})`}>
    <rect x={-300} y={-480} width={600} height={1060} rx={80} fill="#000" opacity={0.14} transform="translate(0 22)" />
    <rect x={-300} y={-480} width={600} height={1060} rx={80} fill={NAVY} />
    <rect x={-276} y={-456} width={552} height={1012} rx={60} fill="#fff" />
    <rect x={-80} y={-440} width={160} height={36} rx={18} fill={NAVY} />
    {children}
  </g>
);

const Scan = ({t}: P) => {
  const done = pop(t, 1.9);
  const line = Math.sin(t * 4) * 150;
  return (
    <>
      <Bg t={t} />
      <Layer>
        <Phone y={1050} p={0.6 + 0.4 * pop(t, 0.05)}>
          <rect x={-240} y={-300} width={480} height={640} rx={36} fill="#2b2e52" />
          <QR x={0} y={20} size={240} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <path key={`${a}${b}`} d={`M${a * 190} ${20 + b * 130} V${20 + b * 190} H${a * 130}`} fill="none" stroke={done > 0 ? GREEN : ORANGE} strokeWidth={18} strokeLinecap="round" />)}
          {t < 1.9 ? <rect x={-180} y={20 + line} width={360} height={10} rx={5} fill={ORANGE} /> : null}
          {done > 0 ? (
            <g transform={`translate(0 20) scale(${done})`}>
              <circle r={110} fill={GREEN} />
              <path d="M-48 4 L-12 40 L52 -34" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
        </Phone>
      </Layer>
      <Pill top={240} size={66} p={pop(t, 0.2)}>الزعفان كيسكاني...</Pill>
    </>
  );
};

const Croissant: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-150 40 Q-140 -90 0 -100 Q140 -90 150 40 Q120 66 96 22 Q60 -18 0 -20 Q-60 -18 -96 22 Q-120 66 -150 40 Z" fill="#E9A23B" stroke="#9C5A17" strokeWidth={10} strokeLinejoin="round" />
    <path d="M-82 -76 Q-56 -50 -56 -12 M0 -99 V-22 M82 -76 Q56 -50 56 -12" fill="none" stroke="#9C5A17" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const WheelScene = ({t}: P) => {
  const spin = prog(t, 0.3, 3.1);
  const angle = 22.5 + 360 * 5 * (1 - Math.pow(1 - spin, 3));
  const win = pop(t, 3.25);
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
              <g transform={`translate(0 -60) rotate(${Math.sin(t * 5) * 5})`}><Croissant s={1.25} /></g>
              <text x={0} y={170} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={800} fontSize={78} fill={NAVY}>ربحت كوراصة!</text>
              <text x={0} y={250} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={600} fontSize={44} fill={ORANGE}>فالزيارة الجاية</text>
            </g>
          </g>
        ) : null}
        <Confetti t={t} at={3.25} />
      </Layer>
      <Pill top={240} size={66} p={pop(t, 0.1) * (1 - prog(t, 3.1, 3.25))}>والعجلة كدور...</Pill>
    </>
  );
};

const Silence = ({t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t * 0.15} zoom={mix(1.1, 1.3, ease(prog(t, 0, 2)))} ox={660} oy={1050}>
      <Matti x={290} t={0} />
      <Table />
      <Zaafan x={760} t={0.2} mood={null} hold="phone" armR={-25} />
      <Mood x={830} y={740} t={t} kind="dots" p={pop(t, 0.2)} />
    </Cafe>
  </>
);

const But = ({sc, t}: P) => (
  <>
    <Bg t={t} />
    <Cafe t={t} zoom={1.14} ox={640}>
      <Matti x={300} t={t} />
      <Table />
      <Zaafan x={760} t={t} mood={t < at(sc, 11.28) ? 'dots' : 'happy'} moodP={t < at(sc, 11.28) ? 1 : pop(t, at(sc, 11.28))} armR={mix(-8, -120, ease(prog(t, at(sc, 11.2), at(sc, 11.7))))} />
      <g transform="translate(540 1215)"><Croissant s={0.55} /></g>
    </Cafe>
    <Line sc={sc} t={t} who="z" />
  </>
);

const Back = ({sc, t}: P) => {
  const e = ease(prog(t, 0.3, 2.2));
  return (
    <>
      <Bg t={t} day />
      <Cafe t={t} zoom={1.04}>
        <Matti x={310} t={t} armL={mix(8, 120 + Math.sin(t * 9) * 18, prog(t, 2.0, 2.4))} />
        <Table />
        <g transform="translate(540 1215)"><Croissant s={0.55} /></g>
        <Zaafan x={mix(1250, 760, e)} t={t} walk={e < 1 ? 1 : 0} mood="happy" moodP={pop(t, 1.2)} />
      </Cafe>
      <Line sc={sc} t={t} />
      <Pill top={500} bg={GREEN} color="#fff" size={46} p={pop(t, 2.4)}>الزيارة الجاية: غدا ✓</Pill>
      <Pill top={1590} size={40} p={pop(t, 0.1)}>من الغد...</Pill>
    </>
  );
};

const Brand = ({sc, t}: P) => {
  const items: [string, number, string][] = [['سكان', 8.0, PURPLE], ['لعب', 8.8, ORANGE], ['رجع', 9.4, GREEN]];
  return (
    <>
      <AbsoluteFill style={{background: NAVY}} />
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 112, color: '#fff', transform: `scale(${pop(t, 0.1)})`}}>TheSpin<span style={{color: ORANGE}}>Gage</span></div>
      {items.map(([label, w, c], i) => {
        const p = pop(t, at(sc, w) - 0.1);
        return (
          <div key={label} style={{position: 'absolute', left: 190, width: 700, top: 660 + i * 300, height: 240, borderRadius: 56, background: c, direction: 'rtl', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 64px', boxSizing: 'border-box', opacity: clamp(p), transform: `translateX(${(1 - p) * (i % 2 ? -300 : 300)}px)`}}>
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 108, color: '#fff'}}>{label}</span>
            <svg width={150} height={150} viewBox="-75 -75 150 150">
              <circle r={70} fill="#fff" />
              {i === 0 ? <g fill="none" stroke={c} strokeWidth={10} strokeLinecap="round"><path d="M-38 -16 V-38 H-16 M16 -38 H38 V-16 M38 16 V38 H16 M-16 38 H-38 V16 M-30 0 H30" /></g> : null}
              {i === 1 ? <g transform={`rotate(${t * 200})`}>{Array.from({length: 8}).map((_, k) => <path key={k} d="M0 0 L0 -48 A48 48 0 0 1 33.9 -33.9 Z" fill={k % 2 ? c : NAVY} transform={`rotate(${k * 45})`} />)}</g> : null}
              {i === 2 ? <path d="M30 -18 A36 36 0 1 0 34 14 M30 -46 V-16 H0" fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /> : null}
            </svg>
          </div>
        );
      })}
    </>
  );
};

const Cta = ({sc, t}: P) => (
  <>
    <AbsoluteFill style={{background: NAVY}} />
    <Line sc={sc} t={t} color="#fff" top={330} size={96} />
    <Layer>
      <QrCard x={540} y={860} s={1.25 * pop(t, 0.3)} />
      <g transform={`translate(540 ${1250 + Math.abs(Math.sin(t * 4)) * 30})`} opacity={prog(t, 0.8, 1.1)}>
        <path d="M0 0 V90 M-44 48 L0 94 L44 48" fill="none" stroke={ORANGE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Layer>
    <Pill top={1430} size={54} p={pop(t, 1.0)}><span style={{direction: 'ltr'}}>thespingage.com</span></Pill>
  </>
);

const VIEWS: Record<string, React.FC<P>> = {hook: Hook, hot: Hot, cold: Cold, all: All, flyer: Flyer, scan: Scan, wheel: WheelScene, silence: Silence, but: But, back: Back, brand: Brand, cta: Cta};

const Scene: React.FC<{sc: S}> = ({sc}) => {
  const f = useCurrentFrame();
  const View = VIEWS[sc.id];
  const inP = sc.from === 0 || sc.id === 'silence' ? 1 : ease(prog(f, 0, 7));
  return (
    <AbsoluteFill style={{opacity: inP, transform: `scale(${1 + (1 - inP) * 0.05})`}}>
      <View sc={sc} t={f / FPS} />
    </AbsoluteFill>
  );
};

export const Reel01Zaafan: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: CREAM}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.frames + (sc.from + sc.frames < acc ? 7 : 0)} name={sc.id}>
          <Scene sc={sc} />
        </Sequence>
      ))}
      {HAS_VOICE
        ? SCENES.filter((s) => s.v).map((s) => (
            <Sequence key={'v' + s.id} from={s.from + Math.round((s.lead ?? 0) * FPS)} durationInFrames={Math.round(((s.b ?? 0) - (s.a ?? 0)) * FPS)} name={'voice-' + s.id}>
              <Audio src={staticFile(s.v === 'z' ? 'reel01/zaafan.mp3' : 'reel01/narrator.mp3')} trimBefore={Math.round((s.a ?? 0) * FPS)} trimAfter={Math.round((s.b ?? 0) * FPS)} />
            </Sequence>
          ))
        : null}
      <Audio src={staticFile('reel01/sfx.wav')} />
    </AbsoluteFill>
  );
};
