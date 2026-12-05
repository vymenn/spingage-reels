import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';
import timing from './review/timing.json';
import words from './review/words.json';
import {Confetti, Layer, Person, QR, clamp, ease, mix, pop, prog} from './cafe/art';

/* Set to true once public/review/voice.mp3 exists */
const HAS_VOICE = true;

const INK = '#102a2e';
const TEAL = '#0F766E';
const CORAL = '#FF6B5A';
const GOLD = '#FFC247';
const MINT = '#EAF7F3';

type SceneT = {id: string; a: number; b: number; lead: number; tail: number; from: number; len: number};
let acc = 0;
const SCENES: SceneT[] = timing.scenes.map((s) => {
  const len = Math.round((s.lead + (s.b - s.a) + s.tail) * FPS);
  const r = {...s, from: acc, len};
  acc += len;
  return r;
});
export const REVIEW_COUNT_FRAMES = acc;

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
const KEY = ['فالنهار؟', 'عشرين.', 'ستمية', 'Google.', 'سبعالاف.', 'دابا؟', 'خمسة.', 'مية', 'وعشرين', 'منو.', 'QR', 'بصراحة،', 'مقابل.', 'ديالك...', 'REVIEW'];

type P = {sc: SceneT; t: number};
const at = (sc: SceneT, w: number) => sc.lead + (w - sc.a);

const Caption: React.FC<P & {dark: boolean}> = ({sc, t, dark}) => {
  const list = (words as [string, number][]).filter(([, w]) => w >= sc.a - 0.02 && w < sc.b - 0.02);
  return (
    <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 232, direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, fontFamily: FONT, fontWeight: 800, fontSize: 76, lineHeight: 1.38}}>
      {list.map(([word, w], i) => {
        const p = pop(t, at(sc, w) - 0.06, 0.28);
        return (
          <span key={i} style={{display: 'inline-block', unicodeBidi: 'isolate', opacity: clamp(p), transform: `translateY(${(1 - p) * 34}px)`, color: KEY.includes(word) ? CORAL : dark ? '#fff' : INK}}>{word}</span>
        );
      })}
    </div>
  );
};

const Bg: React.FC<{dark?: boolean; t: number}> = ({dark, t}) => (
  <AbsoluteFill style={{background: dark ? 'linear-gradient(180deg,#12393d,#081b1e)' : `linear-gradient(180deg,#F6FCFA,${MINT})`}}>
    <div style={{position: 'absolute', left: -240 + Math.sin(t * 0.7) * 40, top: 420, width: 760, height: 760, borderRadius: 999, background: dark ? '#2dd4bf' : '#bfe9de', opacity: dark ? 0.12 : 0.35}} />
    <div style={{position: 'absolute', left: 660 - Math.sin(t * 0.5) * 40, top: 1080, width: 600, height: 600, borderRadius: 999, background: CORAL, opacity: 0.09}} />
  </AbsoluteFill>
);

const Pill: React.FC<{x: number; y: number; w: number; p: number; bg?: string; color?: string; size?: number; children: React.ReactNode}> = ({x, y, w, p, bg = '#fff', color = INK, size = 46, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, padding: '10px 0 16px', borderRadius: 70, background: bg, color, direction: 'rtl', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, boxShadow: '0 16px 36px rgba(10,40,40,.18)', opacity: clamp(p), transform: `scale(${p})`, whiteSpace: 'nowrap'}}>{children}</div>
);

const Big: React.FC<{y: number; value: string; color?: string; size?: number; p?: number}> = ({y, value, color = INK, size = 230, p = 1}) => (
  <div style={{position: 'absolute', left: 120, width: 840, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1, color, opacity: clamp(p), transform: `scale(${0.6 + 0.4 * p})`}}>{value}</div>
);

const star = 'M0 -20 L5.9 -6.2 L20 -6.2 L9 3.6 L12.4 18 L0 9.6 L-12.4 18 L-9 3.6 L-20 -6.2 L-5.9 -6.2 Z';
const Card: React.FC<{x: number; y: number; s?: number; stars: number; rot?: number; color?: string; opacity?: number}> = ({x, y, s = 1, stars, rot = 0, color = TEAL, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <rect x={-130} y={-68} width={260} height={148} rx={28} fill="#000" opacity={0.1} />
    <rect x={-130} y={-76} width={260} height={148} rx={28} fill="#fff" />
    <circle cx={-88} cy={-36} r={22} fill={color} />
    <rect x={-52} y={-48} width={130} height={14} rx={7} fill="#c4d6d3" />
    <rect x={-52} y={-26} width={88} height={11} rx={5} fill="#dde9e7" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={star} transform={`translate(${-92 + i * 46} 30)`} fill={i < stars ? GOLD : '#e3e9e8'} />)}
  </g>
);
const rnd = (i: number, n: number) => {
  const v = Math.sin(i * 73.1 + n * 19.7) * 43758.5453;
  return v - Math.floor(v);
};
const STARS = [5, 4, 5, 3, 5, 4, 5, 2, 4, 5];
const BODY = [TEAL, CORAL, '#7C6CF2', '#E9A23B', '#3B82C4'];

/* ---------- salon ---------- */
const Salon: React.FC<{t: number; zoom?: number; zy?: number; children?: React.ReactNode}> = ({t, zoom = 1, zy = 1100, children}) => (
  <Layer style={{transform: `scale(${zoom})`, transformOrigin: `540px ${zy}px`}}>
    <rect x={-100} y={1480} width={1280} height={500} fill="#cfe6df" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 160 - 40} y={1480} width={80} height={500} fill="#fff" opacity={0.3} />)}
    {/* mirror */}
    <rect x={150} y={640} width={360} height={600} rx={180} fill="#fff" />
    <rect x={172} y={662} width={316} height={556} rx={158} fill="#bfe3f0" />
    <path d={`M${220 + Math.sin(t) * 20} 800 L340 710 M${230 + Math.sin(t) * 20} 880 L400 750`} stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
    <rect x={130} y={1240} width={400} height={30} rx={15} fill={INK} />
    {[180, 240, 300].map((x, i) => <rect key={x} x={x} y={1184 - i * 8} width={34} height={56 + i * 8} rx={12} fill={BODY[i]} />)}
    {/* barber pole */}
    <g>
      <rect x={880} y={700} width={60} height={300} rx={30} fill="#fff" />
      <clipPath id="pole"><rect x={880} y={700} width={60} height={300} rx={30} /></clipPath>
      <g clipPath="url(#pole)">
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M870 ${660 + i * 60 + ((t * 50) % 120) - 60} l80 -40 v28 l-80 40 Z`} fill={i % 2 ? CORAL : TEAL} />)}
      </g>
      <circle cx={910} cy={694} r={34} fill={INK} /><circle cx={910} cy={1006} r={34} fill={INK} />
    </g>
    {children}
  </Layer>
);
const Chair: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 1480)`}>
    <ellipse cx={0} cy={6} rx={130} ry={24} fill="#000" opacity={0.12} />
    <rect x={-14} y={-150} width={28} height={140} fill="#9db4b1" />
    <ellipse cx={0} cy={-8} rx={100} ry={22} fill={INK} />
    <rect x={-120} y={-190} width={240} height={60} rx={28} fill={CORAL} />
    <rect x={70} y={-390} width={64} height={240} rx={30} fill="#e65545" />
  </g>
);

const Ask = ({sc, t}: P) => {
  const enter = ease(prog(t, 0.2, 1.8));
  return (
    <>
      <Bg t={t} />
      <Salon t={t} zoom={mix(1.1, 1, ease(prog(t, 0, 1.6)))}>
        <Chair x={420} />
        <Person x={700} y={1490} s={1.1} t={t} body={TEAL} apron={INK} armL={50} armR={-12} />
        <Person x={mix(1180, 900, enter)} y={1520} s={1.05} t={t} body={CORAL} walk={enter < 1 ? 1 : 0} flip />
        <g transform={`translate(760 760) scale(${pop(t, at(sc, 1.12))}) rotate(${Math.sin(t * 3) * 5})`}>
          <circle r={110} fill={INK} />
          <text textAnchor="middle" y={48} fontFamily={FONT} fontWeight={800} fontSize={140} fill={GOLD}>?</text>
        </g>
      </Salon>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Twenty = ({sc, t}: P) => {
  const n = Math.min(20, Math.floor(prog(t, 0.1, 1.9) * 20 + 0.001));
  return (
    <>
      <Bg t={t + 3} />
      <Big y={590} value={String(n)} color={TEAL} />
      <Pill x={540} y={870} w={380} p={pop(t, 0.1)}>كليان فالنهار</Pill>
      <Layer>
        <rect x={-100} y={1500} width={1280} height={500} fill="#cfe6df" />
        {Array.from({length: 20}).map((_, i) => {
          const p = pop(t, 0.1 + i * 0.09, 0.3);
          const col = i % 5;
          const row = Math.floor(i / 5);
          return <g key={i} opacity={clamp(p)}><Person x={220 + col * 160 + (row % 2) * 24} y={1180 + row * 130 - (1 - p) * 40} s={0.34} t={t + i} body={BODY[(i * 3) % 5]} hair={i % 3 === 0 ? 'bun' : 'short'} /></g>;
        })}
      </Layer>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Month = ({sc, t}: P) => {
  const fill = prog(t, 0.2, 1.9);
  return (
    <>
      <Bg t={t + 5} />
      <Big y={560} value={String(Math.round(ease(fill) * 30) * 20)} color={TEAL} />
      <Pill x={540} y={840} w={420} p={pop(t, 0.1)}>كليان فالشهر</Pill>
      <Layer>
        <rect x={170} y={980} width={740} height={560} rx={44} fill="#fff" />
        <rect x={170} y={980} width={740} height={92} rx={44} fill={INK} />
        <text x={540} y={1044} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={48} fill="#fff">20 × 30</text>
        {Array.from({length: 30}).map((_, i) => {
          const on = i < Math.round(fill * 30);
          const x = 212 + (i % 6) * 115;
          const y = 1104 + Math.floor(i / 6) * 84;
          return (
            <g key={i}>
              <rect x={x} y={y} width={88} height={66} rx={16} fill={on ? TEAL : MINT} />
              <text x={x + 44} y={y + 46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={on ? '#fff' : INK}>{i + 1}</text>
            </g>
          );
        })}
      </Layer>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Imagine = ({sc, t}: P) => (
  <>
    <Bg t={t + 8} />
    <Layer style={{transform: `scale(${mix(1, 1.06, ease(prog(t, 0, sc.len / FPS)))})`, transformOrigin: '540px 1200px'}}>
      <rect x={-100} y={1500} width={1280} height={500} fill="#cfe6df" />
      {[0, 1, 2].map((i) => {
        const x = 250 + i * 290;
        const up = pop(t, at(sc, 8.8) + i * 0.3, 0.6);
        return (
          <g key={i}>
            <Person x={x} y={1510} s={0.9} t={t + i * 2} body={BODY[i]} hair={i === 1 ? 'bun' : 'short'} armR={t > at(sc, 8.8) + i * 0.3 ? -50 : -8} bendR={-60} hold="phone" />
            <Card x={x} y={mix(1150, i === 1 ? 750 : 880, up)} s={up * 0.98} stars={[5, 4, 5][i]} rot={(i - 1) * 6 + Math.sin(t * 2 + i) * 2} color={BODY[i]} />
          </g>
        );
      })}
    </Layer>
    <Pill x={540} y={1550} w={380} p={pop(t, at(sc, 9.88))} bg={INK} color="#fff">رأي فـ Google</Pill>
    <Caption sc={sc} t={t} dark={false} />
  </>
);

const Flood: React.FC<{t: number; n: number; fall?: number}> = ({t, n, fall = 0}) => (
  <Layer>
    {Array.from({length: n}).map((_, i) => {
      const p = pop(t, i * 0.032, 0.4);
      const x = 230 + (i % 3) * 305 + (rnd(i, 1) - 0.5) * 90;
      const y = 700 + (Math.floor(i / 3) % 6) * 160 + (rnd(i, 2) - 0.5) * 60;
      const keep = i === 4;
      const d = keep ? 0 : Math.max(0, fall - rnd(i, 3) * 0.35);
      return <Card key={i} x={x} y={y + d * d * 2600} s={p * 0.9} stars={STARS[i % 10]} rot={(rnd(i, 4) - 0.5) * 14 + d * 90 * (rnd(i, 5) - 0.5)} color={BODY[i % 5]} />;
    })}
  </Layer>
);

const Count = ({sc, t}: P) => (
  <>
    <Bg dark t={t} />
    <Flood t={t} n={36} />
    <div style={{position: 'absolute', left: 230, top: 880, width: 620, height: 370, borderRadius: 60, background: CORAL, transform: `scale(${pop(t, 0.25)})`, boxShadow: '0 40px 90px rgba(0,0,0,.45)'}} />
    <Big y={860} value={String(Math.round(ease(prog(t, 0.2, 1.6)) * 600))} color="#fff" p={pop(t, 0.25)} />
    <Big y={1120} value="رأي فشهر" color="#fff" size={64} p={pop(t, 0.5)} />
    <Caption sc={sc} t={t} dark />
  </>
);

const Year = ({sc, t}: P) => (
  <>
    <Bg dark t={t + 3} />
    <Big y={640} value={String(Math.round(mix(600, 7200, ease(prog(t, 0.15, at(sc, 14.4))))))} color={GOLD} size={270} />
    <Big y={970} value="رأي فعام" color="#fff" size={72} p={pop(t, 0.3)} />
    <Layer>
      {Array.from({length: 12}).map((_, i) => {
        const p = pop(t, 0.2 + i * 0.1, 0.35);
        return (
          <g key={i} transform={`translate(${240 + (i % 4) * 200} ${1180 + Math.floor(i / 4) * 140}) scale(${p})`}>
            <rect x={-82} y={-56} width={164} height={112} rx={24} fill="#fff" />
            <text textAnchor="middle" y={18} fontFamily={FONT} fontWeight={800} fontSize={50} fill={TEAL}>600</text>
          </g>
        );
      })}
      <Confetti t={t} at={at(sc, 13.84)} />
    </Layer>
    <Pill x={540} y={1585} w={560} p={pop(t, 0.6)} bg="rgba(255,255,255,.14)" color="#fff" size={36}>مثال: إلا كتب كلشي</Pill>
    <Caption sc={sc} t={t} dark />
  </>
);

const Now = ({sc, t}: P) => {
  const fall = prog(t, 0, 1.3) * 1.1;
  return (
    <>
      <Bg t={t} />
      {t < 1.5 ? <Flood t={t + 3} n={36} fall={fall} /> : null}
      <div style={{position: 'absolute', left: 160, top: 760, width: 760, height: 560, borderRadius: 56, background: '#fff', boxShadow: '0 40px 90px rgba(10,40,40,.22)', transform: `scale(${pop(t, 0.9, 0.6)}) rotate(${Math.sin(t * 2) * 1.5}deg)`, fontFamily: FONT, textAlign: 'center', color: INK, fontWeight: 800}}>
        <div style={{fontSize: 54, marginTop: 44, direction: 'rtl'}}>صالونك فـ Google</div>
        <div style={{fontSize: 210, lineHeight: 1.2, color: CORAL}}>؟</div>
        <svg width={760} height={90} viewBox="-380 -45 760 90">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={star} transform={`translate(${(i - 2) * 100} 0) scale(2)`} fill="#e3e9e8" />)}</svg>
      </div>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const NotAll = ({sc, t}: P) => {
  const pick = t > at(sc, 18.88);
  return (
    <>
      <Bg t={t + 2} />
      <Layer>
        <rect x={-100} y={1400} width={1280} height={600} fill="#cfe6df" />
        {[0, 1, 2, 3, 4].map((i) => {
          const me = i === 2;
          const p = pop(t, 0.1 + i * 0.12);
          return (
            <g key={i} opacity={clamp(p) * (pick && !me ? 0.35 : 1)}>
              <Person x={196 + i * 172} y={1400} s={0.62 * (pick && me ? 1.2 : 1)} t={t + i} body={pick && !me ? '#9fb3b0' : BODY[i]} hair={i % 2 ? 'bun' : 'short'} armR={pick && me ? -150 : -8} />
            </g>
          );
        })}
        <Card x={540} y={760} s={pop(t, at(sc, 19.4), 0.6) * 1.5} stars={4} />
      </Layer>
      <Pill x={540} y={1490} w={420} p={pop(t, at(sc, 19.6))} bg={INK} color="#fff">1 من كل 5</Pill>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Fifth = ({sc, t}: P) => {
  const a = ease(prog(t, 0.1, 0.9));
  const b = ease(prog(t, 0.5, 1.5));
  return (
    <>
      <Bg dark t={t + 6} />
      <Layer>
        <rect x={230} y={1400 - 640 * a} width={250} height={640 * a} rx={40} fill="#fff" opacity={0.25} />
        <rect x={600} y={1400 - 128 * b} width={250} height={128 * b} rx={40} fill={CORAL} />
        <text x={355} y={1370 - 640 * a} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill="#fff" opacity={a}>600</text>
        <text x={725} y={1370 - 128 * b} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={150} fill={GOLD} opacity={b}>{Math.round(b * 120)}</text>
        <rect x={170} y={1408} width={740} height={10} rx={5} fill="#fff" opacity={0.4} />
      </Layer>
      <Pill x={355} y={1445} w={260} p={pop(t, 0.3)} size={40}>كلشي</Pill>
      <Pill x={725} y={1445} w={260} p={pop(t, 0.7)} size={40} bg={CORAL} color="#fff">1 من 5</Pill>
      <Pill x={540} y={1570} w={420} p={pop(t, 1.0)} size={36} bg="rgba(255,255,255,.14)" color="#fff">مثال ديال الحساب</Pill>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Problem = ({sc, t}: P) => {
  const go = prog(t, 0.2, sc.len / FPS - 0.3);
  return (
    <>
      <Bg t={t} />
      <Salon t={t}>
        <Chair x={340} />
        <Person x={500} y={1500} s={1.1} t={t} body={TEAL} apron={INK} headDown={mix(0, 8, prog(t, at(sc, 24), at(sc, 25)))} />
        <Person x={mix(690, 1150, go)} y={1520} s={1.05} t={t} body={CORAL} walk={go > 0 && go < 1 ? 1 : 0} />
        <g transform={`translate(710 720) scale(${pop(t, at(sc, 24.96))})`}>
          <path d="M-170 -100 H170 Q210 -100 210 -60 V60 Q210 100 170 100 H-60 L-130 170 L-120 100 H-170 Q-210 100 -210 60 V-60 Q-210 -100 -170 -100 Z" fill="#fff" />
          {[-80, 0, 80].map((x, i) => <circle key={x} cx={x} cy={0} r={22} fill={Math.floor(t * 3) % 3 === i ? CORAL : '#c4d6d3'} />)}
        </g>
      </Salon>
      <Pill x={730} y={1330} w={380} p={pop(t, at(sc, 25.88))} bg={INK} color="#fff">ما طلبتيهاش</Pill>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Stand: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-400} width={340} height={420} rx={36} fill={INK} />
    <QR x={0} y={-212} size={230} />
    <text textAnchor="middle" y={-30} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">رأيك كيهمنا</text>
  </g>
);

const Qr = ({sc, t}: P) => {
  const drop = pop(t, at(sc, 26.96) - 0.2, 0.7);
  return (
    <>
      <Bg t={t + 4} />
      <Salon t={t} zoom={mix(1, 1.08, ease(prog(t, 0.5, sc.len / FPS)))}>
        <Stand x={690} y={mix(500, 1240, drop)} s={clamp(drop, 0, 1.1)} />
        {[0, 1, 2].map((i) => {
          const p = pop(t, at(sc, 28.64) + i * 0.3);
          return <g key={i} opacity={clamp(p)}><Person x={300 + i * 240} y={1620} s={0.62 * p} t={t + i} body={BODY[i + 1]} hair={i === 1 ? 'bun' : 'short'} armR={-60} bendR={-70} hold="phone" /></g>;
        })}
      </Salon>
      <Caption sc={sc} t={t} dark={false} />
    </>
  );
};

const Honest = ({sc, t}: P) => (
  <>
    <Bg t={t + 7} />
    <Layer>
      <Card x={380} y={820} s={pop(t, 0.1) * 1.6} stars={5} rot={-5} color={TEAL} />
      <Card x={690} y={1070} s={pop(t, 0.35) * 1.6} stars={3} rot={4} color={CORAL} />
      <Card x={390} y={1320} s={pop(t, 0.6) * 1.6} stars={4} rot={-3} color="#7C6CF2" />
    </Layer>
    <Pill x={730} y={760} w={300} p={pop(t, at(sc, 29.68))} bg={TEAL} color="#fff">بصراحة</Pill>
    <Pill x={720} y={1320} w={340} p={pop(t, at(sc, 30.84))} bg={INK} color="#fff">بلا مقابل</Pill>
    <Caption sc={sc} t={t} dark={false} />
  </>
);

const Calc = ({sc, t}: P) => {
  const up = pop(t, 0.05, 0.7);
  const row = (label: string, v: string, i: number, hi?: boolean) => {
    const p = pop(t, 0.35 + i * 0.4);
    return (
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '26px 0 0', padding: '14px 36px 24px', borderRadius: 32, background: hi ? CORAL : MINT, color: hi ? '#fff' : INK, opacity: clamp(p), transform: `translateX(${(1 - p) * 140}px)`, fontSize: 48}}>
        <span>{label}</span><span style={{fontSize: 62, direction: 'ltr'}}>{v}</span>
      </div>
    );
  };
  return (
    <>
      <Bg dark t={t} />
      <div style={{position: 'absolute', left: 150, top: mix(1900, 640, up), width: 780, borderRadius: 56, background: '#fff', padding: '30px 44px 52px', boxSizing: 'border-box', direction: 'rtl', fontFamily: FONT, fontWeight: 800, color: INK, transform: `perspective(1800px) rotateX(${mix(20, 4, ease(prog(t, 0, 1.5)))}deg)`, boxShadow: '0 60px 100px rgba(0,0,0,.45)'}}>
        <div style={{fontSize: 56, textAlign: 'center'}}>حسبها ليك</div>
        {row('كليان فالنهار', '___', 0)}
        {row('فالشهر', '× 30', 1)}
        {row('1 من كل 5', '÷ 5', 2)}
        {row('آراء فالشهر', '= ?', 3, true)}
      </div>
      <Pill x={540} y={1530} w={560} p={pop(t, at(sc, 33.88))} bg={GOLD}>قول ليا شحال طلعات</Pill>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const Cta = ({sc, t}: P) => {
  const typed = 'REVIEW'.slice(0, Math.floor(prog(t, at(sc, 35.04), at(sc, 35.04) + 0.7) * 6 + 0.001));
  const sent = t > at(sc, 36.2);
  return (
    <>
      <Bg dark t={t + 2} />
      <Layer>
        {[0, 1, 2].map((i) => <Card key={i} x={290 + i * 250} y={860 + Math.sin(t * 2 + i * 2) * 18 - (i === 1 ? 110 : 0)} s={pop(t, 0.1 + i * 0.15)} stars={[4, 5, 3][i]} rot={(i - 1) * 8} color={BODY[i]} />)}
        <Confetti t={t} at={at(sc, 36.2)} />
      </Layer>
      <div style={{position: 'absolute', left: 150, top: 1110, width: 780, height: 160, borderRadius: 90, background: '#fff', transform: `scale(${pop(t, 0.2)})`, fontFamily: FONT, fontWeight: 800}}>
        <div style={{position: 'absolute', left: 52, top: 22, fontSize: 70, color: INK, letterSpacing: 4}}>
          {typed}<span style={{opacity: !sent && Math.floor(t * 3) % 2 ? 1 : 0, color: TEAL}}>|</span>
        </div>
        <div style={{position: 'absolute', right: 18, top: 18, width: 124, height: 124, borderRadius: 99, background: sent ? TEAL : CORAL, transform: `scale(${1 + 0.18 * Math.max(0, 1 - Math.abs(t - at(sc, 36.2)) / 0.18)})`}}>
          <svg width={124} height={124}><path d="M36 38 L98 62 L36 86 L48 62 Z" fill="#fff" /></svg>
        </div>
      </div>
      <Pill x={540} y={1370} w={460} p={pop(t, at(sc, 35.6))} bg={GOLD}>كتبها فالكومونتير</Pill>
      <Caption sc={sc} t={t} dark />
    </>
  );
};

const VIEWS: Record<string, React.FC<P>> = {ask: Ask, twenty: Twenty, month: Month, imagine: Imagine, count: Count, year: Year, now: Now, notall: NotAll, fifth: Fifth, problem: Problem, qr: Qr, honest: Honest, calc: Calc, cta: Cta};
const DARK = ['count', 'year', 'fifth', 'calc', 'cta'];

const Scene: React.FC<{sc: SceneT}> = ({sc}) => {
  const f = useCurrentFrame();
  const View = VIEWS[sc.id];
  const inP = sc.from === 0 ? 1 : ease(prog(f, 0, 8));
  return (
    <AbsoluteFill style={{opacity: inP, transform: `scale(${1 + (1 - inP) * 0.05})`}}>
      <View sc={sc} t={f / FPS} />
    </AbsoluteFill>
  );
};

export const ReviewCount: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const cur = SCENES.filter((s) => s.from <= f).pop()!;
  return (
    <AbsoluteFill style={{background: MINT}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.len + (sc.from + sc.len < acc ? 8 : 0)} name={sc.id}>
          <Scene sc={sc} />
        </Sequence>
      ))}
      {HAS_VOICE
        ? SCENES.map((sc) => (
            <Sequence key={'v' + sc.id} from={sc.from + Math.round(sc.lead * FPS)} durationInFrames={Math.round((sc.b - sc.a) * FPS)} name={'voice-' + sc.id}>
              <Audio src={staticFile('review/voice.mp3')} trimBefore={Math.round(sc.a * FPS)} trimAfter={Math.round(sc.b * FPS)} />
            </Sequence>
          ))
        : null}
      <Audio src={staticFile('review/sfx.wav')} />
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 165, height: 10, borderRadius: 10, background: DARK.includes(cur.id) ? 'rgba(255,255,255,.18)' : 'rgba(10,40,40,.12)'}}>
        <div style={{width: `${(f / acc) * 100}%`, height: '100%', borderRadius: 10, background: CORAL}} />
      </div>
    </AbsoluteFill>
  );
};
