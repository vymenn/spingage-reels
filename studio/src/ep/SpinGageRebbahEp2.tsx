// TheSpinGage - Episode 2 "الحاج ربّاح". Texts and settings: src/rebbah/script.json
// Timings come from the audio: python3 scripts/rebbah_audio.py -> src/rebbah/timeline.json
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import cfg from './rebbah/script.json';
import timeline from './rebbah/timeline.json';
import {C, Dialogue, FONT, Retro, Subs, Word, popIn, ramp, useCairo} from './zaafan/kit';
import {CafeBg, D1, D2, D3, D4, D5, D6, GiftBubble, Tap} from './zaafan/demo';
import {FPS, SAFE_LEFT, SAFE_WIDTH} from './config';

export const REBBAH_FRAMES = timeline.total;
type Sc = {id: string; line: string; from: number; frames: number; voiceAt: number; dur: number; words: Word[]};
type P = {sc: Sc};
const SCENES = timeline.scenes as Sc[];
const UI = cfg.ui;
const asset = (f: string) => staticFile(`${cfg.dir}/${f}`);

/* generated clip: retimed to fill the scene, with an extra camera zoom and optional jump cuts */
const Clip: React.FC<{
  file: string; secs: number; frames: number; from?: number; to?: number; origin?: string;
  cuts?: {at: number; zoom: number}[]; shake?: [number, number]; filter?: string; start?: number;
}> = ({file, secs, frames, from = 1.02, to = 1.09, origin = '50% 35%', cuts = [], shake, filter, start = 0}) => {
  const f = useCurrentFrame();
  const rate = Math.min(1.2, Math.max(0.66, (secs - 0.1) / (frames / FPS)));
  const cut = cuts.reduce((z, c) => (f >= c.at ? c.zoom : z), 1);
  const punch = ramp(f, 0, 6, 1.045, 1);
  const k = shake && f >= shake[0] && f < shake[1] ? 1 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#0b0710', filter}}>
      <OffthreadVideo
        muted
        trimBefore={Math.round(start * FPS)}
        src={asset(`video/${file}`)}
        playbackRate={rate}
        style={{width: 1080, height: 1920, objectFit: 'cover', transformOrigin: origin, transform: `translate(${k * Math.sin(f * 2.7) * 9}px, ${k * Math.cos(f * 3.3) * 7}px) scale(${ramp(f, 0, frames, from, to) * cut * punch})`}}
      />
    </AbsoluteFill>
  );
};

const S1: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clip file="v1.mp4" secs={4} frames={sc.frames} from={1.0} to={1.32} origin="52% 38%" />
      <Retro />
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, 0, 14, 1, 0)}} />
      <Subs words={sc.words} voiceAt={sc.voiceAt} />
    </>
  );
};

const Talk: React.FC<P & {file: string; secs: number; origin: string; to?: number; shake?: boolean; cuts?: {at: number; zoom: number}[]}> = ({sc, file, secs, origin, to = 1.09, shake, cuts}) => (
  <>
    <Clip file={file} secs={secs} frames={sc.frames} to={to} origin={origin} cuts={cuts} shake={shake ? [Math.round(sc.frames * 0.55), sc.frames] : undefined} />
    <Retro />
    <Dialogue words={sc.words} voiceAt={sc.voiceAt} speaker={UI.speaker} />
  </>
);

const Choice: React.FC<{label: string; top: number; at: number; primary?: boolean}> = ({label, top, at, primary}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: SAFE_LEFT + 30, width: SAFE_WIDTH - 60, top, height: 108, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${C.white}`, background: primary ? C.gold : C.night, color: primary ? '#211400' : C.white, fontFamily: FONT, fontWeight: 800, fontSize: 54, lineHeight: '92px', textAlign: 'center', direction: 'rtl', boxShadow: '0 14px 30px rgba(0,0,0,0.55)', transform: `scale(${popIn(f, at, 10) * (1 + Math.sin(f / 6 + top) * 0.012)})`}}>
      {label}
    </div>
  );
};

const S4: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const cue = (i: number) => sc.voiceAt + Math.round(sc.words[cfg.buttonCues[i]].s * FPS);
  const count = sc.voiceAt + Math.round(sc.dur * FPS);
  const left = 2 - Math.floor((f - count) / FPS);
  return (
    <>
      <Clip file="v4.mp4" secs={8} frames={sc.frames} origin="50% 36%" cuts={[{at: cue(0), zoom: 1.1}, {at: cue(1), zoom: 1.0}, {at: count, zoom: 1.12}]} />
      <Retro />
      <Subs words={sc.words} voiceAt={sc.voiceAt} hideAfter={cue(0)} />
      <Choice label={UI.btn1} top={1270} at={cue(0)} primary />
      <Choice label={UI.btn2} top={1405} at={cue(1)} />
      {f >= count && left > 0 && (
        <div style={{position: 'absolute', left: SAFE_LEFT, top: 300, width: 150, height: 150, borderRadius: 90, background: `conic-gradient(${C.gold} ${360 - (((f - count) % FPS) / FPS) * 360}deg, rgba(255,255,255,0.15) 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 118, height: 118, borderRadius: 70, background: C.night, color: C.white, fontFamily: FONT, fontWeight: 800, fontSize: 76, textAlign: 'center', lineHeight: '110px'}}>{left}</div>
        </div>
      )}
    </>
  );
};

const S5: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clip file="v5.mp4" secs={6} frames={sc.frames} to={1.12} origin="50% 40%" cuts={[{at: Math.round(sc.frames * 0.55), zoom: 1.12}]} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 55% 55%, rgba(255,190,80,0.22), rgba(255,140,40,0.06) 60%, transparent)', mixBlendMode: 'screen'}} />
      <Retro />
      <AbsoluteFill style={{background: '#fff3d8', opacity: ramp(f, 0, 8, 0.85, 0)}} />
      <Subs words={sc.words} voiceAt={sc.voiceAt} />
    </>
  );
};

const S6: React.FC<P> = ({sc}) => (
  <>
    <Clip file="v6.mp4" secs={3.9} frames={sc.frames} to={1.14} origin="55% 40%" filter="saturate(0.8)" />
    <Retro />
    <Subs words={sc.words} voiceAt={sc.voiceAt} />
  </>
);

/* demo: big word first, then the subtitle takes its place */
const WORD_FRAMES = 18;
const Demo: React.FC<P & {i: number}> = ({sc, i}) => {
  const f = useCurrentFrame();
  const screens = [<D1 />, <D2 dur={sc.frames} />, <D3 dur={sc.frames} />, <D4 dur={sc.frames} />, <D5 />, <D6 />];
  const p = popIn(f, 0, 10);
  return (
    <>
      {i < 6 ? (
        <>
          <CafeBg />
          {screens[i]}
          {i === 2 && <Tap x={537} y={1262} at={3} />}
          {i === 3 && <Tap x={696} y={1108} at={Math.round(sc.frames * 0.38)} />}
          {i === 3 && <Tap x={537} y={1252} at={Math.round(sc.frames * 0.68)} />}
        </>
      ) : (
        <>
          <Clip file="v5.mp4" secs={2.4} start={3.6} frames={sc.frames} from={1.04} to={1.12} origin="50% 35%" />
          <GiftBubble />
        </>
      )}
      {f < WORD_FRAMES && (
        <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 288, textAlign: 'center', direction: 'rtl', fontFamily: FONT, fontWeight: 800, fontSize: 150, lineHeight: 1.35, color: C.gold, textShadow: '0 8px 0 #2a0f47, 0 14px 36px rgba(0,0,0,0.7)', transform: `scale(${0.5 + 0.5 * p})`, opacity: ramp(f, WORD_FRAMES - 4, WORD_FRAMES, 1, 0)}}>
          {cfg.words[i]}
        </div>
      )}
      <Subs words={sc.words} voiceAt={sc.voiceAt} showFrom={WORD_FRAMES} />
      <AbsoluteFill style={{background: '#fff', opacity: ramp(f, 0, 5, 0.35, 0)}} />
    </>
  );
};

const Wheel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: 410, top: 1150, transform: `scale(${popIn(f, 24, 11)})`}}>
      <g transform={`rotate(${f * 4})`}>
        {new Array(8).fill(0).map((_, i) => (
          <path key={i} transform={`rotate(${i * 45})`} d="M0 0L110 0A110 110 0 0 1 77.8 77.8Z" fill={i % 2 ? '#fff3d6' : '#6b21a8'} />
        ))}
        <circle r={112} fill="none" stroke={C.gold} strokeWidth={14} />
      </g>
      <circle r={22} fill={C.gold} stroke="#fff" strokeWidth={6} />
      <path d="M-20 -128h40L0 -92Z" fill="#fff" />
    </svg>
  );
};

const S8: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const glow = 0.75 + 0.25 * Math.sin(f / 5);
  const flicker = f < 12 && f % 4 < 1 ? 0.35 : 1;
  const ctaAt = sc.voiceAt + Math.round((sc.words[1]?.s ?? 0.6) * FPS);
  return (
    <>
      <CafeBg />
      <AbsoluteFill style={{background: 'rgba(14,4,28,0.6)'}} />
      <div style={{position: 'absolute', left: SAFE_LEFT, width: SAFE_WIDTH, top: 620, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 118, color: '#fff', opacity: flicker, transform: `scale(${popIn(f, 0, 11) * (1 + f * 0.0006)})`, textShadow: `0 0 ${14 * glow}px #fff, 0 0 ${36 * glow}px ${C.gold}, 0 0 ${80 * glow}px #a855f7, 0 0 ${120 * glow}px #a855f7`}}>
        {UI.brand.split('').map((ch, i) => (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - popIn(f, i * 1.5, 9)) * -140 + Math.sin(f / 6 + i * 0.6) * 5}px)`, opacity: ramp(f, i * 1.5, i * 1.5 + 4)}}>{ch}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: SAFE_LEFT + 150, width: SAFE_WIDTH - 300, top: 920, height: 130, borderRadius: 70, background: C.gold, color: '#211400', fontFamily: FONT, fontWeight: 800, fontSize: 66, lineHeight: '116px', textAlign: 'center', direction: 'rtl', transform: `scale(${popIn(f, ctaAt, 10) * (1 + Math.sin(f / 5) * 0.02)})`}}>
        {UI.cta}
      </div>
      <Wheel />
    </>
  );
};

const render = (sc: Sc) => {
  if (sc.id.startsWith('d')) return <Demo sc={sc} i={Number(sc.id.slice(1)) - 1} />;
  switch (sc.id) {
    case 's1': return <S1 sc={sc} />;
    case 's2': return <Talk sc={sc} file="v2.mp4" secs={3.1} origin="45% 38%" to={1.13} />;
    case 's3': return <Talk sc={sc} file="v3.mp4" secs={4} origin="48% 45%" to={1.1} shake />;
    case 's4': return <S4 sc={sc} />;
    case 's5': return <S5 sc={sc} />;
    case 's6': return <S6 sc={sc} />;
    case 's8': return <S8 sc={sc} />;
    default: return <Talk sc={sc} file="v9.mp4" secs={3.8} origin="48% 33%" to={1.1} cuts={[{at: Math.round(sc.frames * 0.5), zoom: 1.14}]} />;
  }
};

export const SpinGageRebbahEp2: React.FC = () => {
  useCairo();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.from} durationInFrames={sc.frames} name={sc.id}>
          {render(sc)}
          <Sequence from={sc.voiceAt} name={`voice-${sc.line}`}>
            <Audio src={asset(`voice/${sc.line}.wav`)} />
          </Sequence>
        </Sequence>
      ))}
      <Audio src={asset(cfg.music)} />
    </AbsoluteFill>
  );
};
