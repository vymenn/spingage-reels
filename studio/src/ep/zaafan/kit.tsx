import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import cfg from './script.json';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from '../config';

export const C = cfg.colors;
export const UI = cfg.ui;
export const FONT = 'CairoZ, sans-serif';
export const asset = (f: string) => staticFile(`${cfg.dir}/${f}`);
export const img = (k: keyof typeof cfg.images) => asset(cfg.images[k]);
export type Word = {w: string; s: number; e: number};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
export const popIn = (f: number, at: number, damping = 13) => spring({frame: f - at, fps: FPS, config: {damping, mass: 0.7, stiffness: 170}});

export const useCairo = () => {
  const [handle] = useState(() => delayRender('cairo-zaafan'));
  useEffect(() => {
    const faces: Promise<unknown>[] = [];
    for (const w of ['600', '800']) {
      faces.push(loadFont({family: 'CairoZ', weight: w, url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`), unicodeRange: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'}));
      faces.push(loadFont({family: 'CairoZ', weight: w, url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`), unicodeRange: 'U+0000-00FF,U+2000-206F'}));
    }
    Promise.all(faces).then(() => continueRender(handle)).catch((e) => cancelRender(e));
  }, [handle]);
};

/* 2.5D shot: blurred copy behind, the full square scene in front, both moving at different speeds */
export const Shot: React.FC<{
  src: string; from?: number; to?: number; dur: number; origin?: string; x?: number; y?: number;
  top?: number; filter?: string; breathe?: boolean; children?: React.ReactNode;
}> = ({src, from = 1, to = 1.08, dur, origin = '50% 40%', x = 0, y = 0, top = 300, filter, breathe = true}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], clamp);
  const s = from + (to - from) * p;
  const br = breathe ? Math.sin(f / 13) * 0.004 : 0;
  const punch = ramp(f, 0, 6, 1.045, 1);
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0710', overflow: 'hidden', filter}}>
      <Img src={src.replace('.png', '_bg.jpg')} style={{position: 'absolute', width: 1920, height: 1920, left: -420 - x * p * 0.4, top: 0, transform: `scale(${1.08 + (s - from) * 0.4})`}} />
      <div style={{position: 'absolute', left: 0, top, width: 1080, height: 1080}}>
        <Img src={src.replace('.png', '_fg.png')} style={{width: 1080, height: 1080, transformOrigin: origin, transform: `translate(${x * p}px, ${y * p}px) scale(${(s + br) * punch})`}} />
      </div>
    </AbsoluteFill>
  );
};

export const Retro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(to bottom, rgba(0,0,0,0.13) 0px, rgba(0,0,0,0.13) 1px, transparent 1px, transparent 5px)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 65% at 50% 48%, transparent 55%, rgba(0,0,0,0.62) 100%)'}} />
      <Img src={asset('grain.png')} style={{position: 'absolute', width: 1160, height: 2062, left: -((f * 37) % 80), top: -((f * 53) % 142), opacity: 0.07, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

const chunk = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  words.forEach((w) => {
    cur.push(w);
    len += w.w.length + 1;
    if (/[،؟:…!.]$/.test(w.w) ? len > 9 : len > 22) {
      out.push(cur); cur = []; len = 0;
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

/* narrator subtitles: dark pill, active word in gold */
export const Subs: React.FC<{words: Word[]; voiceAt: number; hideAfter?: number; showFrom?: number}> = ({words, voiceAt, hideAfter, showFrom}) => {
  const f = useCurrentFrame();
  const t = (f - voiceAt) / FPS;
  if (f < voiceAt - 2 || (hideAfter !== undefined && f >= hideAfter) || (showFrom !== undefined && f < showFrom)) return null;
  const chunks = chunk(words);
  let i = 0;
  chunks.forEach((c, k) => {
    if (t >= c[0].s - 0.05) i = k;
  });
  const c = chunks[i];
  const p = popIn(f, Math.max(voiceAt + Math.round(c[0].s * FPS) - 2, showFrom ?? 0), 16);
  return (
    <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 1392, height: 140, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, maxWidth: SAFE_WIDTH, background: C.pill, borderRadius: 36, padding: '4px 34px 10px', transform: `scale(${0.9 + 0.1 * p})`, fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.3, textAlign: 'center'}}>
        {c.map((w, k) => (
          <span key={k} style={{unicodeBidi: 'isolate', color: t >= w.s - 0.03 && (k === c.length - 1 || t < c[k + 1].s - 0.03) ? C.gold : C.white}}>{w.w}</span>
        ))}
      </div>
    </div>
  );
};

/* video-game dialogue box for Zaafan, words appear one by one */
export const Dialogue: React.FC<{words: Word[]; voiceAt: number; speaker?: string}> = ({words, voiceAt, speaker = UI.speaker}) => {
  const f = useCurrentFrame();
  const t = (f - voiceAt) / FPS;
  const p = popIn(f, 0, 15);
  return (
    <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 1270, height: 262, boxSizing: 'border-box', background: C.night, border: `6px solid ${C.white}`, borderRadius: 24, boxShadow: '0 0 0 5px rgba(0,0,0,0.6), 0 18px 40px rgba(0,0,0,0.5)', transform: `translateY(${(1 - p) * 60}px)`, fontFamily: FONT}}>
      <div style={{position: 'absolute', right: 28, top: -44, background: C.gold, color: '#1a1204', fontWeight: 800, fontSize: 40, padding: '0 28px 6px', borderRadius: 14, border: `4px solid ${C.white}`, direction: 'rtl'}}>{speaker}</div>
      <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', alignContent: 'center', columnGap: 15, height: '100%', padding: '14px 36px 8px', boxSizing: 'border-box', fontWeight: 800, fontSize: 52, lineHeight: 1.36, color: C.white}}>
        {words.map((w, k) => (
          <span key={k} style={{unicodeBidi: 'isolate', opacity: t >= w.s - 0.04 ? 1 : 0}}>{w.w}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 30, bottom: 6, color: C.gold, fontSize: 34, opacity: Math.floor(f / 10) % 2 ? 0.15 : 1}}>▼</div>
    </div>
  );
};
