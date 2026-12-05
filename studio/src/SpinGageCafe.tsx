import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, cancelRender} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';
import timing from './cafe/timing.json';
import words from './cafe/words.json';
import {CREAM, Confetti, Cup, GREEN, GREY, Gift, Layer, Machine, NAVY, ORANGE, PURPLE, Person, QR, Shop, Wheel, clamp, ease, mix, pop, prog} from './cafe/art';

type SceneT = {id: string; a: number; b: number; lead: number; tail: number; from: number; len: number};
let acc = 0;
const SCENES: SceneT[] = timing.scenes.map((s) => {
  const len = Math.round((s.lead + (s.b - s.a) + s.tail) * FPS);
  const r = {...s, from: acc, len};
  acc += len;
  return r;
});
export const SPINGAGE_CAFE_FRAMES = acc;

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

const FONT = 'CairoSG, sans-serif';
const KEY = ['القهوة', 'وكيمشي.', 'جارك.', 'سبب', 'الفيلم', 'QR', 'والو.', 'العجلة.', 'ربح!', 'الجاية.', 'عندك.', 'الإحصائيات', 'والزبناء', 'TheSpinGage', 'SPIN'];

/* Word-by-word captions, synced to the voice */
const Caption: React.FC<{sc: SceneT; t: number; dark: boolean; size?: number}> = ({sc, t, dark, size = 76}) => {
  const list = (words as [string, number][]).filter(([, w]) => w >= sc.a - 0.02 && w < sc.b - 0.05);
  return (
    <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 232, direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.38}}>
      {list.map(([word, at], i) => {
        const p = pop(t, sc.lead + (at - sc.a) - 0.06, 0.28);
        const key = KEY.includes(word) && !(word === 'القهوة' && sc.id !== 'good');
        return (
          <span key={i} style={{display: 'inline-block', unicodeBidi: 'isolate', opacity: clamp(p), transform: `translateY(${(1 - p) * 34}px) scale(${0.85 + 0.15 * p})`, color: key ? ORANGE : dark ? '#fff' : NAVY}}>
            {word}
          </span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{x: number; y: number; w: number; p: number; bg?: string; color?: string; size?: number; children: React.ReactNode}> = ({x, y, w, p, bg = '#fff', color = NAVY, size = 44, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, padding: '10px 0 16px', borderRadius: 60, background: bg, color, direction: 'rtl', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, boxShadow: '0 16px 36px rgba(20,20,50,.18)', opacity: clamp(p), transform: `scale(${p})`, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Check = ({x, y, p, c = GREEN}: {x: number; y: number; p: number; c?: string}) => (
  <g transform={`translate(${x} ${y}) scale(${p})`}>
    <circle r={44} fill={c} />
    <path d="M-20 2 L-5 17 L22 -14" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Bg: React.FC<{a: string; b: string; t: number; glow?: string}> = ({a, b, t, glow = '#ffffff'}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${a}, ${b})`}}>
    <div style={{position: 'absolute', left: -220 + Math.sin(t * 0.7) * 40, top: 380, width: 760, height: 760, borderRadius: 999, background: glow, opacity: 0.22}} />
    <div style={{position: 'absolute', left: 640 - Math.sin(t * 0.5) * 40, top: 1000, width: 620, height: 620, borderRadius: 999, background: glow, opacity: 0.16}} />
  </AbsoluteFill>
);

/* ---------- café interior ---------- */
const Interior: React.FC<{t: number; zoom?: number; zx?: number; zy?: number; children?: React.ReactNode; front?: React.ReactNode; ownerArm?: number; ownerBend?: number; ownerHold?: 'cup' | null}> = ({t, zoom = 1, zx = 540, zy = 1100, children, front, ownerArm = -14, ownerBend = 0, ownerHold = null}) => (
  <Layer style={{transform: `scale(${zoom})`, transformOrigin: `${zx}px ${zy}px`}}>
    {/* window with sun */}
    <rect x={560} y={650} width={380} height={330} rx={34} fill="#BFE3F5" />
    <circle cx={850} cy={mix(940, 740, ease(prog(t, 0, 2.5)))} r={56} fill="#FFC94D" />
    <path d="M750 650 V980 M560 815 H940" stroke="#fff" strokeWidth={16} />
    <rect x={560} y={650} width={380} height={330} rx={34} fill="none" stroke="#fff" strokeWidth={20} />
    {/* lamps */}
    {[250, 520].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(t * 1.4 + i) * 2} ${x} 560)`}>
        <line x1={x} y1={560} x2={x} y2={680} stroke={NAVY} strokeWidth={6} />
        <path d={`M${x - 52} 730 Q${x} 640 ${x + 52} 730 Z`} fill={ORANGE} />
        <circle cx={x} cy={736} r={18} fill="#FFE3A3" />
      </g>
    ))}
    <rect x={-100} y={1480} width={1280} height={500} fill="#E9D8C2" />
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={540 + (i - 4) * 130} y1={1480} x2={540 + (i - 4) * 330} y2={1920} stroke="#dcc6a9" strokeWidth={5} />
    ))}
    <Person x={410} y={1470} s={1.25} t={t} body={ORANGE} apron={NAVY} armR={ownerArm} bendR={ownerBend} hold={ownerHold} />
    {/* counter */}
    <rect x={100} y={1190} width={520} height={310} rx={26} fill="#8a5a3b" />
    <rect x={80} y={1170} width={560} height={46} rx={20} fill="#6b3f24" />
    {[190, 300, 410, 520].map((x) => <rect key={x} x={x} y={1250} width={16} height={216} rx={8} fill="#000" opacity={0.12} />)}
    <Machine x={190} y={1170} t={t} />
    {children}
    {front}
  </Layer>
);

const Morning = ({sc, t}: {sc: SceneT; t: number}) => (
  <>
    <Bg a="#FFF3DF" b={CREAM} t={t} glow="#FFD9A0" />
    <Interior t={t} zoom={mix(1.12, 1, ease(prog(t, 0, 1.6)))}>
      <g transform={`translate(500 1170) scale(${pop(t, 1.2)})`}><Cup x={0} y={0} s={0.9} t={t} /></g>
      {/* door sign flips to open */}
      <g transform={`translate(780 1130) scale(${Math.abs(Math.cos(prog(t, 1.4, 2.0) * Math.PI))} 1) rotate(${Math.sin(t * 3) * 3})`}>
        <path d="M-70 -70 L0 -130 L70 -70" fill="none" stroke={NAVY} strokeWidth={6} />
        <rect x={-110} y={-76} width={220} height={110} rx={24} fill={t > 1.7 ? GREEN : GREY} />
        {t > 1.7 ? <path d="M-36 -22 L-10 4 L40 -46" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" /> : <path d="M-28 -50 L28 8 M28 -50 L-28 8" stroke="#fff" strokeWidth={14} strokeLinecap="round" />}
      </g>
    </Interior>
    <Caption sc={sc} t={t} dark={false} />
  </>
);

const Good = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const enter = ease(prog(t, 0, 1.4));
  return (
    <>
      <Bg a="#FFF3DF" b={CREAM} t={t + 3} glow="#FFD9A0" />
      <Interior t={t} zoom={mix(1, 1.08, ease(prog(t, 0, sc.len / FPS)))} ownerArm={-62} ownerBend={-20}>
        <Person x={mix(1180, 780, enter)} y={1520} s={1.2} t={t} walk={enter < 1 ? 1 : 0} flip armR={t > L(5.16) ? mix(-8, -150, pop(t, L(5.16))) : -8} />
        <g transform={`translate(${mix(470, 640, ease(prog(t, 1.2, 2.2)))} 1170)`}><Cup x={0} y={0} s={0.9} t={t} /></g>
        <Check x={560} y={1030} p={pop(t, L(3.12))} />
        <Check x={330} y={640} p={pop(t, L(4.36))} />
        {[0, 1, 2].map((i) => {
          const p = prog(t, L(5.6) + i * 0.18, L(5.6) + i * 0.18 + 1.4);
          return <path key={i} d="M0 14 C-34 -8 -22 -36 0 -18 C22 -36 34 -8 0 14 Z" fill="#ff5d7a" opacity={Math.sin(p * Math.PI)} transform={`translate(${770 + (i - 1) * 74} ${740 - p * 130}) scale(1.7)`} />;
        })}
      </Interior>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Pays = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const coin = ease(prog(t, 0.15, 1.0));
  const go = prog(t, L(9.04) - 0.1, sc.len / FPS);
  const grey = prog(t, L(9.04), L(9.04) + 1.2);
  return (
    <>
      <Bg a="#FFF3DF" b={CREAM} t={t + 6} glow="#FFD9A0" />
      <AbsoluteFill style={{filter: `saturate(${1 - grey * 0.55})`}}>
        <Interior t={t} zoom={1.08} ownerArm={t > 2.4 ? -12 : -70} ownerBend={t > 2.4 ? 0 : -24}>
          <rect x={940} y={900} width={190} height={580} rx={20} fill={NAVY} />
          <rect x={956} y={916} width={158} height={564} rx={12} fill="#BFE3F5" />
          <Person x={mix(760, 1130, go)} y={1520} s={1.2} t={t} walk={go > 0 && go < 1 ? 1 : 0} flip={go <= 0} armR={t < 1.2 ? -70 : t > L(7.9) && t < L(9) ? -145 : -8} opacity={1 - prog(go, 0.75, 1)} />
          <g transform={`translate(${mix(700, 420, coin)} ${mix(1080, 1120, coin) - Math.sin(coin * Math.PI) * 220}) scale(${1 - prog(t, 1.05, 1.3)})`}>
            <circle r={48} fill="#FFC94D" stroke="#d99a16" strokeWidth={9} />
            <text textAnchor="middle" y={17} fontSize={48} fontFamily={FONT} fontWeight={800} fill="#8a5f06">DH</text>
          </g>
          <g transform={`translate(640 760) scale(${pop(t, L(8.16)) * (1 - prog(t, L(9.2), L(9.5)))})`}>
            <path d="M-100 -70 H100 Q130 -70 130 -40 V40 Q130 70 100 70 H60 L90 120 L10 70 H-100 Q-130 70 -130 40 V-40 Q-130 -70 -100 -70 Z" fill="#fff" />
            <path d="M0 30 C-60 -8 -40 -52 0 -22 C40 -52 60 -8 0 30 Z" fill="#ff5d7a" />
          </g>
        </Interior>
      </AbsoluteFill>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

/* ---------- street ---------- */
const Street: React.FC<{t: number; night?: number; mineLit?: number; otherLit?: number; children: React.ReactNode}> = ({t, mineLit = 1, otherLit = 1, children}) => (
  <Layer>
    {[0, 1, 2].map((i) => {
      const x = ((i * 430 + t * 18) % 1400) - 160;
      return <g key={i} transform={`translate(${x} ${640 + i * 60})`} opacity={0.65}><ellipse rx={80} ry={30} fill="#fff" /><ellipse cx={40} cy={-18} rx={48} ry={32} fill="#fff" /></g>;
    })}
    <Shop x={330} ground={1400} wall="#F7C9A1" awning={ORANGE} kind="mine" lit={mineLit} />
    <Shop x={750} ground={1400} wall="#C9CBE0" awning="#6f7394" kind="other" lit={otherLit} />
    <rect x={-20} y={1400} width={1120} height={200} fill="#D8CFC4" />
    <rect x={-20} y={1590} width={1120} height={340} fill="#4a4c5e" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 260 - 30} y={1740} width={130} height={16} rx={8} fill="#fff" opacity={0.6} />)}
    {children}
  </Layer>
);

/* customer path used by "tomorrow" and rewound by "rewind": 0..1 */
const lostWalk = (p: number, t: number) => {
  const x = p < 0.8 ? mix(40, 850, p / 0.8) : 850;
  const inP = prog(p, 0.8, 1);
  return <Person x={x} y={mix(1540, 1410, inP)} s={mix(0.82, 0.55, inP)} t={t} walk={p > 0 && p < 1 ? 1 : 0} opacity={1 - prog(inP, 0.5, 1)} />;
};

const Tomorrow = ({sc, t}: {sc: SceneT; t: number}) => {
  const p = prog(t, 0.25, sc.len / FPS - 0.35);
  return (
    <>
      <Bg a="#DCE8F5" b="#F4EEE6" t={t} />
      <Street t={t} mineLit={1 - p * 0.6} otherLit={0.5 + p * 0.5}>
        {lostWalk(p, t)}
        <g transform={`translate(750 668) scale(${pop(t, 3.2)})`}><circle r={52} fill={NAVY} /><path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#fff" strokeWidth={0} /><text textAnchor="middle" y={20} fontFamily={FONT} fontWeight={800} fontSize={56} fill="#fff">+1</text></g>
      </Street>
      <Label x={330} y={655} w={250} p={pop(t, 0.2)} bg={ORANGE} color="#fff">قهوتك</Label>
      <Label x={750} y={760} w={220} p={pop(t, 0.4)}>جارك</Label>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Why = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const card = pop(t, L(14.72));
  return (
    <>
      <Bg a="#2a2d4d" b="#12132a" t={t} glow="#6a6fb0" />
      <Layer>
        <ellipse cx={540} cy={1500} rx={430} ry={80} fill="#fff" opacity={0.07} />
        <g transform={`translate(310 1500)`}><Person x={0} y={0} s={1.15} t={t * 0.4} body={ORANGE} apron={NAVY} headDown={mix(0, 18, ease(prog(t, 0.2, 1.2)))} armL={4} armR={-4} /></g>
        <g transform="translate(250 1120) scale(0.9)" opacity={prog(t, 0.2, 0.6) * (1 - prog(t, L(14.4), L(14.8)))}><Cup x={160} y={140} s={1.2} t={t} /></g>
        <Check x={500} y={1130} p={pop(t, L(13.92)) * (1 - prog(t, L(14.5), L(14.8)))} />
        <g transform={`translate(710 1060) rotate(${Math.sin(t * 2) * 3}) scale(${card})`}>
          <rect x={-200} y={-240} width={400} height={480} rx={44} fill="#fff" opacity={0.08} />
          <rect x={-200} y={-240} width={400} height={480} rx={44} fill="none" stroke="#fff" strokeWidth={9} strokeDasharray="30 26" strokeDashoffset={-t * 40} />
          <text textAnchor="middle" y={70} fontFamily={FONT} fontWeight={800} fontSize={230} fill={ORANGE}>?</text>
        </g>
      </Layer>
      <Label x={710} y={1330} w={380} p={pop(t, L(15.76))}>سبب باش يرجع</Label>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Rewind = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const start = L(17.8);
  const end = sc.len / FPS - 0.45;
  const r = ease(prog(t, start, end));
  const on = t > start && t < end;
  const frame = useCurrentFrame();
  return (
    <>
      <Bg a="#DCE8F5" b="#F4EEE6" t={t} />
      <AbsoluteFill style={{filter: on ? 'hue-rotate(-18deg) contrast(1.15)' : 'none', transform: on ? `translateX(${((frame % 3) - 1) * 7}px)` : undefined}}>
        <Street t={-r * 25} mineLit={0.4 + r * 0.6} otherLit={1 - r * 0.5}>
          {lostWalk(1 - r, -t * 2)}
        </Street>
      </AbsoluteFill>
      {on ? (
        <AbsoluteFill>
          <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(20,20,45,.16) 0 4px, transparent 4px 12px)'}} />
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: (frame * (47 + i * 23) + i * 640) % 1920, height: 26 + i * 14, background: 'rgba(255,255,255,.45)'}} />)}
        </AbsoluteFill>
      ) : null}
      <Layer>
        <g transform={`translate(540 900) scale(${pop(t, start) * (1 - prog(t, end, end + 0.3))})`} opacity={Math.floor(t * 4) % 2 ? 0.75 : 1}>
          <circle r={140} fill={NAVY} />
          <path d="M-6 -62 L-86 0 L-6 62 Z M78 -62 L-2 0 L78 62 Z" fill="#fff" />
        </g>
      </Layer>
      <div style={{position: 'absolute', left: 120, top: 200, width: 840, height: 330, borderRadius: 44, background: 'rgba(255,255,255,.9)', opacity: prog(t, 0, 0.25)}} />
      <Caption sc={sc} t={t} dark={false} />
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - Math.abs(t - end - 0.2) / 0.22)}} />
    </>
  );
};

/* ---------- table with QR ---------- */
const QrScene = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const drop = pop(t, L(20.8), 0.6);
  const z = mix(1, 1.14, ease(prog(t, L(20.4), sc.len / FPS)));
  return (
    <>
      <Bg a="#FFF3DF" b={CREAM} t={t} glow="#FFD9A0" />
      <Layer style={{transform: `scale(${z})`, transformOrigin: '600px 1150px'}}>
        <rect x={-100} y={1480} width={1280} height={500} fill="#E9D8C2" />
        <Person x={220} y={1500} s={1.15} t={t} armR={-40} bendR={-30} />
        <ellipse cx={610} cy={1230} rx={340} ry={80} fill="#8a5a3b" />
        <ellipse cx={610} cy={1214} rx={340} ry={80} fill="#a8734e" />
        <rect x={588} y={1292} width={44} height={200} fill="#6b3f24" />
        <ellipse cx={610} cy={1494} rx={140} ry={30} fill="#6b3f24" />
        <Cup x={420} y={1215} s={0.95} t={t} />
        <g transform={`translate(690 ${mix(500, 1210, drop)}) rotate(${mix(-14, 0, drop)})`} opacity={prog(t, L(20.8) - 0.05, L(20.8) + 0.1)}>
          <ellipse cx={0} cy={8} rx={150} ry={26} fill="#000" opacity={0.18} />
          <path d="M-150 -380 H150 Q172 -380 172 -358 V0 H-172 V-358 Q-172 -380 -150 -380 Z" fill={NAVY} />
          <QR x={0} y={-200} size={230} />
          <text textAnchor="middle" y={-30} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff">SCAN &amp; SPIN</text>
        </g>
        {[0, 1].map((i) => {
          const p = (t * 0.8 + i * 0.5) % 1;
          return <rect key={i} x={690 - 180 - p * 60} y={800 - p * 60} width={360 + p * 120} height={430 + p * 120} rx={50} fill="none" stroke={ORANGE} strokeWidth={10} opacity={t > L(21.6) ? 1 - p : 0} />;
        })}
      </Layer>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Phone: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; ry?: number; children: React.ReactNode}> = ({x, y, w = 500, h = 920, rot = 0, ry = 0, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 72, background: NAVY, padding: 18, transform: `perspective(1800px) rotateY(${ry}deg) rotate(${rot}deg)`, boxShadow: '30px 46px 80px rgba(20,20,50,.35)'}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 56, background: '#fff', overflow: 'hidden'}}>
      {children}
      <div style={{position: 'absolute', top: 16, left: '50%', width: 150, height: 40, marginLeft: -75, borderRadius: 30, background: NAVY}} />
    </div>
  </div>
);

const Scan = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const up = pop(t, 0, 0.7);
  const done = t > L(23.4);
  const line = 250 + Math.abs(((t * 0.9) % 2) - 1) * 300;
  return (
    <>
      <Bg a="#EFE7FF" b={CREAM} t={t} glow="#C9B2FF" />
      <Phone h={850} x={540} y={mix(1900, 1030, up)} ry={mix(-28, -9, ease(prog(t, 0, 1.4)))} rot={Math.sin(t * 1.6) * 1.5}>
        <div style={{position: 'absolute', inset: 0, background: done ? '#fff' : '#2b2d45'}} />
        <Layer style={{inset: 0}}>
          <g transform="translate(-290 -600)">
            {!done ? (
              <g transform="translate(522 1000)">
                <QR x={0} y={0} size={240} />
                <path d="M-170 -100 V-170 H-100 M100 -170 H170 V-100 M170 100 V170 H100 M-100 170 H-170 V100" fill="none" stroke={ORANGE} strokeWidth={18} strokeLinecap="round" />
                <rect x={-160} y={line - 400} width={320} height={10} rx={5} fill={ORANGE} />
              </g>
            ) : (
              <g>
                <Wheel x={522} y={900} r={150} angle={t * 30} />
                <Check x={522} y={1160} p={pop(t, L(23.4))} />
              </g>
            )}
          </g>
        </Layer>
      </Phone>
      <Label x={540} y={1490} w={420} p={pop(t, L(23.68))} bg={NAVY} color="#fff">بلا تطبيق</Label>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

/* wheel angle continues from "spin" into "win"; ends with a segment centre under the pointer */
const FINAL = 360 * 5 + 360 - 22.5;
const wheelAngle = (tSpin: number, spinLen: number) => {
  const p = prog(tSpin, 1.2, spinLen - 0.15);
  return FINAL * (1 - Math.pow(1 - p, 3));
};

const Spin = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const followed = t > L(25.95);
  const wheelIn = pop(t, L(26.55), 0.55);
  const len = sc.len / FPS;
  return (
    <>
      <Bg a="#2b1f5e" b="#12132a" t={t} glow={PURPLE} />
      {t < L(26.75) ? (
        <>
          <Phone x={540} y={1060} ry={-8}>
            <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily: FONT, fontWeight: 800}}>
              <div style={{width: 200, height: 200, borderRadius: 999, background: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={150} height={130} viewBox="-70 -80 150 130"><path d="M-56 -36 H56 L42 40 Q0 58 -42 40 Z" fill="#fff" /><path d="M40 -18 Q92 -14 76 14 Q66 30 38 24" fill="none" stroke="#fff" strokeWidth={12} /></svg>
              </div>
              <div style={{width: 280, height: 26, borderRadius: 20, background: '#e4e4ee'}} />
              <div style={{width: 200, height: 22, borderRadius: 20, background: '#eeeef5'}} />
              <div style={{marginTop: 80, width: 340, padding: '16px 0 24px', borderRadius: 34, textAlign: 'center', fontSize: 52, color: '#fff', background: followed ? GREEN : PURPLE, transform: `scale(${1 - 0.12 * Math.max(0, 1 - Math.abs(t - L(25.95)) / 0.15)})`}}>
                {followed ? 'متابَع ✓' : 'فولو'}
              </div>
            </div>
          </Phone>
          <Layer>
            <circle cx={540} cy={1220} r={prog(t, L(25.95), L(25.95) + 0.5) * 160} fill="none" stroke="#fff" strokeWidth={10} opacity={1 - prog(t, L(25.95), L(25.95) + 0.5)} />
          </Layer>
        </>
      ) : null}
      <Layer>
        <g transform={`translate(540 1080) scale(${wheelIn})`} opacity={prog(t, L(26.55), L(26.7))}>
          <Wheel x={0} y={0} r={370} angle={wheelAngle(t, len)} tilt={0.97} />
        </g>
      </Layer>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Win = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const shrink = ease(prog(t, 0.7, 1.4));
  const ticket = pop(t, L(29.84), 0.6);
  return (
    <>
      <Bg a="#2b1f5e" b="#12132a" t={t + 4} glow={PURPLE} />
      <Layer>
        <g opacity={1 - shrink * 0.85}><Wheel x={540} y={mix(1080, 1180, shrink)} r={mix(370, 250, shrink)} angle={FINAL} tilt={0.97} /></g>
        <g opacity={1 - ticket}><g transform={`translate(540 ${mix(1080, 960, shrink)}) scale(${pop(t, L(27.92)) * 1.9})`}><Gift x={0} y={0} open={ease(prog(t, L(27.92) + 0.3, L(27.92) + 0.8))} /></g></g>
        <g transform={`translate(540 1040) rotate(${mix(-30, -5, ticket)}) scale(${ticket})`}>
          <path d="M-390 -220 H390 V-40 A40 40 0 0 0 390 40 V220 H-390 V40 A40 40 0 0 0 -390 -40 Z" fill="#fff" />
          <line x1={-150} y1={-220} x2={-150} y2={220} stroke="#c9c9d6" strokeWidth={6} strokeDasharray="18 16" />
          <Gift x={-266} y={20} s={0.85} />
        </g>
        <Confetti t={t} at={L(27.92)} />
      </Layer>
      <div style={{position: 'absolute', left: 430, top: 900, width: 460, direction: 'rtl', textAlign: 'center', fontFamily: FONT, color: NAVY, opacity: clamp(ticket), transform: `rotate(-5deg) scale(${ticket})`}}>
        <div style={{fontSize: 80, fontWeight: 800}}>قهوة فابور</div>
        <div style={{fontSize: 48, fontWeight: 800, color: ORANGE}}>فالمرة الجاية</div>
      </div>
      <Label x={540} y={1390} w={400} p={pop(t, L(30.24))} bg={ORANGE} color="#fff">مثال ديال هدية</Label>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Back = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const end = L(33.48) + 0.3;
  const p = prog(t, 0.1, end);
  const inP = prog(p, 0.78, 1);
  const x = p < 0.78 ? mix(1060, 430, p / 0.78) : 430;
  return (
    <>
      <Bg a="#FFF3DF" b={CREAM} t={t} glow="#FFD9A0" />
      <Street t={t} mineLit={0.4 + 0.6 * inP} otherLit={0.4}>
        <Person x={x} y={mix(1540, 1410, inP)} s={mix(0.82, 0.55, inP)} t={t} walk={p > 0 && p < 1 ? 1 : 0} flip opacity={1 - prog(inP, 0.5, 1)} />
        <g transform={`translate(${x} ${mix(1010, 1110, inP)}) scale(${(1 - prog(inP, 0.3, 0.8)) * 0.55})`}><Gift x={0} y={0} /></g>
        <Check x={330} y={720} p={pop(t, end) * 1.5} />
        <Confetti t={t} at={end} />
      </Street>
      <Label x={750} y={760} w={220} p={pop(t, 0.2)}>جارك</Label>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Dash = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const up = pop(t, 0.1, 0.8);
  const bars = [0.34, 0.46, 0.4, 0.62, 0.56, 0.78, 0.94];
  return (
    <>
      <Bg a="#1d1f45" b="#0f101f" t={t} glow={PURPLE} />
      <div style={{position: 'absolute', left: 130, top: mix(1900, 640, up), width: 820, height: 900, borderRadius: 48, background: '#fff', transform: `perspective(2000px) rotateX(${mix(30, 7, ease(prog(t, 0, 1.6)))}deg) rotateY(${mix(-14, 5, ease(prog(t, 0, sc.len / FPS)))}deg)`, boxShadow: '0 60px 100px rgba(0,0,0,.45)', padding: 48, boxSizing: 'border-box', direction: 'rtl', fontFamily: FONT, color: NAVY, fontWeight: 800}}>
        <div style={{fontSize: 50}}>الإحصائيات</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 28, height: 220, marginTop: 10, direction: 'ltr'}}>
          {bars.map((v, i) => <div key={i} style={{flex: 1, height: 220 * v * ease(prog(t, 0.45 + i * 0.09, 1.15 + i * 0.09)), borderRadius: 18, background: i === 6 ? ORANGE : PURPLE}} />)}
        </div>
        <div style={{fontSize: 50, marginTop: 20}}>الزبناء</div>
        {[ORANGE, PURPLE, GREEN].map((c, i) => {
          const p = pop(t, 1.0 + i * 0.25);
          return (
            <div key={c} style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 16, padding: 16, borderRadius: 28, background: '#f4f4fa', opacity: clamp(p), transform: `translateX(${(1 - p) * 120}px)`}}>
              <div style={{width: 70, height: 70, borderRadius: 99, background: c}} />
              <div style={{flex: 1}}><div style={{width: 300 - i * 40, height: 20, borderRadius: 20, background: '#c9cadb'}} /><div style={{width: 180, height: 16, borderRadius: 20, background: '#dfe0ec', marginTop: 14}} /></div>
              <div style={{width: 56, height: 56, borderRadius: 99, background: GREEN, color: '#fff', fontSize: 34, lineHeight: '52px', textAlign: 'center'}}>✓</div>
            </div>
          );
        })}
      </div>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Who = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const items = [
    {y: 660, at: L(38.04), c: ORANGE, name: 'قهوة', icon: <g transform="scale(1.1)"><path d="M-56 -36 H56 L42 40 Q0 58 -42 40 Z" fill="#fff" /><path d="M40 -18 Q92 -14 76 14 Q66 30 38 24" fill="none" stroke="#fff" strokeWidth={12} /></g>},
    {y: 970, at: L(38.64), c: PURPLE, name: 'ريسطو', icon: <g><path d="M-76 36 Q-76 -44 0 -44 Q76 -44 76 36 Z" fill="#fff" /><circle cy={-56} r={13} fill="#fff" /><rect x={-92} y={46} width={184} height={18} rx={9} fill="#fff" /></g>},
    {y: 1280, at: L(39.3), c: NAVY, name: 'صالون', icon: <g stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round"><circle cx={-42} cy={40} r={24} /><circle cx={42} cy={40} r={24} /><path d="M-26 22 L42 -60 M26 22 L-42 -60" /></g>},
  ];
  return (
    <>
      <Bg a="#FFF3DF" b={CREAM} t={t} glow="#FFD9A0" />
      {items.map((it, i) => {
        const p = pop(t, it.at - 0.1);
        return (
          <div key={it.name} style={{position: 'absolute', left: 170, top: it.y, width: 740, height: 270, borderRadius: 54, background: '#fff', boxShadow: '0 28px 60px rgba(20,20,50,.16)', opacity: clamp(p), transform: `translateX(${(1 - p) * (i % 2 ? -400 : 400)}px) rotate(${(i - 1) * 1.5}deg)`}}>
            <svg width={210} height={210} viewBox="-105 -105 210 210" style={{position: 'absolute', right: 30, top: 30}}><rect x={-105} y={-105} width={210} height={210} rx={44} fill={it.c} />{it.icon}</svg>
            <div style={{position: 'absolute', right: 290, top: 66, fontFamily: FONT, fontWeight: 800, fontSize: 86, color: NAVY, direction: 'rtl'}}>{it.name}</div>
          </div>
        );
      })}
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Cta = ({sc, t}: {sc: SceneT; t: number}) => {
  const L = (w: number) => sc.lead + (w - sc.a);
  const typed = 'SPIN'.slice(0, Math.floor(prog(t, L(42.0), L(42.0) + 0.55) * 4 + 0.001));
  const sent = t > L(42.9);
  return (
    <>
      <Bg a="#2b1f5e" b="#0f101f" t={t} glow={PURPLE} />
      <Layer>
        <g transform={`translate(540 790) scale(${pop(t, 0.1, 0.7)})`}><Wheel x={0} y={0} r={215} angle={t * 55} /></g>
        <Confetti t={t} at={L(42.9)} />
      </Layer>
      <div style={{position: 'absolute', left: 120, width: 840, top: 1070, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 110, color: '#fff', opacity: prog(t, L(40.5), L(40.8)), transform: `scale(${0.8 + 0.2 * pop(t, L(40.5))})`}}>
        The<span style={{color: ORANGE}}>Spin</span>Gage
      </div>
      <div style={{position: 'absolute', left: 150, top: 1260, width: 780, height: 140, borderRadius: 80, background: '#fff', transform: `scale(${pop(t, L(41.76) - 0.2)})`, fontFamily: FONT, fontWeight: 800}}>
        <div style={{position: 'absolute', left: 44, top: 22, fontSize: 60, color: NAVY, letterSpacing: 4}}>
          {typed}
          <span style={{opacity: !sent && Math.floor(t * 3) % 2 ? 1 : 0, color: PURPLE}}>|</span>
        </div>
        <div style={{position: 'absolute', right: 16, top: 16, width: 108, height: 108, borderRadius: 99, background: sent ? GREEN : ORANGE, transform: `scale(${1 + 0.18 * Math.max(0, 1 - Math.abs(t - L(42.9)) / 0.18)})`}}>
          <svg width={108} height={108}><path d="M32 34 L84 54 L32 74 L42 54 Z" fill="#fff" /></svg>
        </div>
      </div>
      <div style={{position: 'absolute', left: 120, width: 840, top: 1440, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 46, color: '#c9c9e6', opacity: prog(t, L(43.0), L(43.4))}}>thespingage.com</div>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const VIEWS: Record<string, React.FC<{sc: SceneT; t: number}>> = {
  morning: Morning, good: Good, pays: Pays, tomorrow: Tomorrow, why: Why, rewind: Rewind, qr: QrScene,
  scan: Scan, spin: Spin, win: Win, back: Back, dash: Dash, who: Who, cta: Cta,
};
const DARK = ['why', 'spin', 'win', 'dash', 'cta'];
const NO_FADE = ['good', 'pays', 'win', 'qr'];

const Scene: React.FC<{sc: SceneT}> = ({sc}) => {
  const f = useCurrentFrame();
  const View = VIEWS[sc.id];
  const inP = NO_FADE.includes(sc.id) ? 1 : ease(prog(f, 0, 8));
  return (
    <AbsoluteFill style={{opacity: sc.from === 0 ? 1 : inP, transform: `scale(${1 + (1 - inP) * 0.05})`}}>
      <View sc={sc} t={f / FPS} />
    </AbsoluteFill>
  );
};

export const SpinGageCafe: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const cur = SCENES.filter((s) => s.from <= f).pop()!;
  const dark = DARK.includes(cur.id);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.len + (sc.from + sc.len < acc ? 8 : 0)} name={sc.id}>
          <Scene sc={sc} />
        </Sequence>
      ))}
      {SCENES.map((sc) => (
        <Sequence key={'v' + sc.id} from={sc.from + Math.round(sc.lead * FPS)} durationInFrames={Math.round((sc.b - sc.a) * FPS)} name={'voice-' + sc.id}>
          <Audio src={staticFile('spingage-cafe/voice.mp3')} trimBefore={Math.round(sc.a * FPS)} trimAfter={Math.round(sc.b * FPS)} />
        </Sequence>
      ))}
      <Audio src={staticFile('spingage-cafe/sfx.wav')} />
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 165, height: 10, borderRadius: 10, background: dark ? 'rgba(255,255,255,.18)' : 'rgba(20,20,50,.12)'}}>
        <div style={{width: `${(f / acc) * 100}%`, height: '100%', borderRadius: 10, background: ORANGE}} />
      </div>
    </AbsoluteFill>
  );
};
