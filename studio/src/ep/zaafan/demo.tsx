/* Product demo screens, drawn entirely in code. QR codes are random patterns (not scannable). */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {C, FONT, UI, popIn, ramp} from './kit';

const GOLD = C.gold;

export const CafeBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.violetDeep} 0%, ${C.violet} 55%, #3a1c14 78%, #1c0d09 100%)`, overflow: 'hidden'}}>
      {new Array(16).fill(0).map((_, i) => {
        const s = 50 + random('s' + i) * 130;
        return <div key={i} style={{position: 'absolute', left: random('x' + i) * 1080 - s / 2 + Math.sin(f / 40 + i) * 14, top: random('y' + i) * 1100 + f * 0.25, width: s, height: s, borderRadius: s, background: `radial-gradient(circle, ${i % 3 ? 'rgba(255,179,71,0.24)' : 'rgba(155,92,246,0.28)'} 0%, ${i % 3 ? 'rgba(255,179,71,0.14)' : 'rgba(155,92,246,0.16)'} 45%, transparent 70%)`}} />;
      })}
      <div style={{position: 'absolute', left: -200, right: -200, top: 1330, height: 700, background: 'linear-gradient(180deg,#6b3a22,#2a140c)', filter: 'blur(6px)'}} />
    </AbsoluteFill>
  );
};

export const FakeQR: React.FC<{size: number}> = ({size}) => {
  const n = 21;
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  return (
    <div style={{background: '#fff', padding: size * 0.06, borderRadius: size * 0.06, width: size, height: size}}>
      <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size}>
        {new Array(n * n).fill(0).map((_, i) => {
          const x = i % n, y = Math.floor(i / n);
          return !finder(x, y) && random('qr' + i) > 0.52 ? <rect key={i} x={x} y={y} width={1.02} height={1.02} fill="#111" /> : null;
        })}
        {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
          <g key={`${x}-${y}`}><rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.4} fill="none" stroke="#111" strokeWidth={1} /><circle cx={x + 3.5} cy={y + 3.5} r={1.5} fill="#111" /></g>
        ))}
      </svg>
    </div>
  );
};

const Cup: React.FC<{s: number; color?: string}> = ({s, color = '#fff'}) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 28h34v10a17 17 0 0 1-34 0z" /><path d="M46 31h4a7 7 0 0 1 0 14h-6" /><path d="M22 8c-4 5 4 7 0 12M34 8c-4 5 4 7 0 12" />
  </svg>
);
const Gift: React.FC<{s: number; color?: string}> = ({s, color = '#fff'}) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round">
    <path d="M10 28h44v28H10zM6 18h52v10H6zM32 18v38" /><path d="M32 18c-14 0-16-12-8-12 6 0 8 12 8 12zm0 0c14 0 16-12 8-12-6 0-8 12-8 12z" />
  </svg>
);
const Cake: React.FC<{s: number; color?: string}> = ({s, color = '#fff'}) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <path d="M10 54V32h44v22zM10 42c7 7 15-6 22 0s15 6 22 0M32 32V20" /><path d="M32 8c5 6 3 9 0 9s-5-3 0-9z" />
  </svg>
);
const icons = [Cup, Cake, null, Gift];

const Stand: React.FC<{w: number}> = ({w}) => (
  <div style={{width: w, background: 'linear-gradient(170deg,#1d1330,#0c0814)', border: '4px solid rgba(255,255,255,0.55)', borderRadius: 30, boxShadow: '0 40px 80px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: `${w * 0.04}px 0`, fontFamily: FONT, color: '#fff'}}>
    <Cup s={w * 0.11} color={GOLD} />
    <div style={{fontWeight: 800, fontSize: w * 0.085, lineHeight: 1.1}}>{UI.shop}</div>
    <div style={{fontSize: w * 0.036, opacity: 0.75}}>{UI.shopSub}</div>
    <div style={{textAlign: 'center', fontWeight: 800, fontSize: w * 0.1, lineHeight: 1.04, margin: `${w * 0.03}px 0`}}>
      {UI.stand.map((l, i) => <div key={i} style={{color: i === 2 ? GOLD : '#fff'}}>{l}</div>)}
    </div>
    <FakeQR size={w * 0.36} />
    <div style={{fontSize: w * 0.045, fontWeight: 600, marginTop: 4}}>{UI.scanMe}</div>
    <div style={{display: 'flex', gap: w * 0.05, marginTop: w * 0.02}}>
      {UI.prizes.map((p, i) => {
        const I = icons[i];
        return (
          <div key={p} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: w * 0.03, color: GOLD, fontWeight: 800}}>
            {I ? <I s={w * 0.08} color={GOLD} /> : <div style={{fontSize: w * 0.055, lineHeight: `${w * 0.08}px`}}>%</div>}
            <div style={{color: '#fff'}}>{p}</div>
          </div>
        );
      })}
    </div>
  </div>
);

const Phone: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#fff'}) => {
  const f = useCurrentFrame();
  const p = popIn(f, 0, 15);
  return (
    <div style={{position: 'absolute', left: 285, top: 505, width: 510, height: 875, borderRadius: 70, background: '#0a0a0e', padding: 15, boxSizing: 'border-box', boxShadow: '0 40px 90px rgba(0,0,0,0.65), 0 0 0 3px #4a4a55', transform: `translateY(${(1 - p) * 120 + Math.sin(f / 18) * 5}px) rotate(${Math.sin(f / 31) * 0.8}deg) scale(${0.96 + f * 0.0004})`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 56, overflow: 'hidden', background: bg, fontFamily: FONT}}>
        {children}
        <div style={{position: 'absolute', top: 14, left: 175, width: 130, height: 34, borderRadius: 20, background: '#000'}} />
      </div>
    </div>
  );
};

export const D1: React.FC = () => {
  const f = useCurrentFrame();
  const p = popIn(f, 0, 12);
  return (
    <div style={{position: 'absolute', left: 260, top: 520, transform: `translateY(${(1 - p) * -260}px) scale(${0.97 + f * 0.0007}) perspective(1400px) rotateY(${ramp(f, 0, 70, -14, 4)}deg)`}}>
      <Stand w={560} />
    </div>
  );
};

export const D2: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const lock = popIn(f, dur * 0.62, 11);
  const sz = 270 - 50 * ramp(f, dur * 0.4, dur * 0.62);
  const corner = (r: number) => <div key={r} style={{position: 'absolute', width: 54, height: 54, borderTop: `10px solid ${GOLD}`, borderLeft: `10px solid ${GOLD}`, borderRadius: '16px 0 0 0', left: r === 0 || r === 3 ? 0 : undefined, right: r === 1 || r === 2 ? 0 : undefined, top: r < 2 ? 0 : undefined, bottom: r >= 2 ? 0 : undefined, transform: `rotate(${r * 90}deg)`}} />;
  return (
    <Phone bg="#241610">
      <div style={{position: 'absolute', left: 40, top: 80, transform: `scale(${ramp(f, 0, dur, 1, 1.07)}) rotate(${Math.sin(f / 15) * 1.2}deg)`}}><Stand w={400} /></div>
      <div style={{position: 'absolute', left: 240 - sz / 2, top: 540 - sz / 2, width: sz, height: sz}}>
        {[0, 1, 2, 3].map(corner)}
        <div style={{position: 'absolute', left: 14, right: 14, height: 6, background: GOLD, boxShadow: `0 0 22px ${GOLD}`, top: 20 + ((f * 7) % (sz - 40)), opacity: f < dur * 0.62 ? 1 : 0}} />
      </div>
      <div style={{position: 'absolute', left: 190, bottom: 28, width: 100, height: 100, borderRadius: 60, border: '8px solid #fff'}} />
      <div style={{position: 'absolute', left: 190, top: 490, width: 100, height: 100, borderRadius: 60, background: '#22c55e', color: '#fff', fontSize: 66, fontWeight: 800, textAlign: 'center', lineHeight: '96px', transform: `scale(${f < dur * 0.62 ? 0 : lock})`}}>✓</div>
    </Phone>
  );
};

export const D3: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const t = ramp(f, 4, dur * 0.88);
  const eased = 1 - Math.pow(1 - t, 3);
  // 4 sectors; sector 0 (coffee) stops under the top pointer
  const angle = eased * (360 * 4);
  const R = 200;
  return (
    <Phone bg={`linear-gradient(180deg,${C.violet},${C.violetDeep})`}>
      <div style={{position: 'absolute', top: 80, width: '100%', textAlign: 'center', color: '#fff'}}>
        <div style={{fontWeight: 800, fontSize: 48}}>{UI.shop}</div>
        <div style={{fontSize: 24, opacity: 0.75}}>{UI.shopSub}</div>
      </div>
      <svg width={440} height={440} viewBox="-220 -220 440 440" style={{position: 'absolute', left: 20, top: 248, transform: `rotate(${angle}deg)`}}>
        <circle r={216} fill={GOLD} />
        {UI.prizes.map((p, i) => {
          const a0 = ((i * 90 - 135) * Math.PI) / 180, a1 = ((i * 90 - 45) * Math.PI) / 180;
          const I = icons[i];
          return (
            <g key={p}>
              <path d={`M0 0L${R * Math.cos(a0)} ${R * Math.sin(a0)}A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}Z`} fill={i % 2 ? '#fff3d6' : '#6b21a8'} />
              <g transform={`rotate(${i * 90})`}>
                <g transform="translate(-34,-182)">{I ? <I s={68} color={i % 2 ? '#4c1d95' : '#fff'} /> : <text x={34} y={52} textAnchor="middle" fontSize={54} fontWeight={800} fill="#fff">%</text>}</g>
                <text y={-84} textAnchor="middle" fontSize={25} fontWeight={800} fontFamily={FONT} fill={i % 2 ? '#4c1d95' : '#fff'}>{p}</text>
              </g>
            </g>
          );
        })}
        <circle r={40} fill={GOLD} stroke="#fff" strokeWidth={7} />
      </svg>
      <div style={{position: 'absolute', left: 215, top: 228, width: 0, height: 0, borderLeft: '25px solid transparent', borderRight: '25px solid transparent', borderTop: '52px solid #fff', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 712, height: 82, borderRadius: 50, background: GOLD, color: '#231503', fontWeight: 800, fontSize: 34, textAlign: 'center', lineHeight: '78px', transform: `scale(${f < 6 ? 0.94 : 1})`}}>{UI.spin}</div>
    </Phone>
  );
};

export const D4: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const checked = f >= dur * 0.38;
  const pressed = f >= dur * 0.68;
  const field = (label: string, value: string, k: number) => (
    <div style={{marginTop: 22}}>
      <div style={{fontSize: 25, fontWeight: 800, color: '#2b2440'}}>{label}</div>
      <div style={{border: '3px solid #d9d4e6', borderRadius: 18, padding: '8px 18px', fontSize: 28, color: '#17122a', height: 46, direction: 'ltr'}}>{value.slice(0, Math.max(0, Math.floor((f - k * 3) * 2)))}</div>
    </div>
  );
  return (
    <Phone>
      <div style={{padding: '78px 34px'}}>
        <div style={{fontSize: 36, fontWeight: 800, color: '#2a0f47', textAlign: 'center'}}>{UI.formTitle}</div>
        {field(UI.name, UI.nameValue, 0)}
        {field(UI.phone, UI.phoneValue, 3)}
        {field(UI.email, '', 6)}
        <div style={{display: 'flex', direction: 'rtl', alignItems: 'center', gap: 18, marginTop: 34, background: '#f4efff', borderRadius: 18, padding: '16px 18px'}}>
          <div style={{width: 50, height: 50, flex: 'none', borderRadius: 12, border: '4px solid #6b21a8', background: checked ? '#6b21a8' : '#fff', color: '#fff', fontSize: 36, fontWeight: 800, textAlign: 'center', lineHeight: '46px', transform: `scale(${checked ? 0.7 + 0.3 * popIn(f, dur * 0.38, 9) : 1})`}}>{checked ? '✓' : ''}</div>
          <div style={{fontSize: 29, fontWeight: 800, color: '#2a0f47'}}>{UI.consent}</div>
        </div>
        <div style={{marginTop: 34, height: 86, borderRadius: 24, background: checked ? GOLD : '#e6e1ee', color: checked ? '#231503' : '#8a839c', fontSize: 38, fontWeight: 800, textAlign: 'center', lineHeight: '82px', transform: `scale(${pressed ? 0.95 : 1})`, boxShadow: pressed ? `0 0 34px ${GOLD}` : 'none'}}>{UI.validate}</div>
      </div>
    </Phone>
  );
};

export const Confetti: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(90).fill(0).map((_, i) => {
        const a = random('a' + i) * Math.PI * 2, v = 10 + random('v' + i) * 24;
        const x = 540 + Math.cos(a) * v * f * 0.8, y = 720 + Math.sin(a) * v * f * 0.7 + 0.55 * f * f;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 28, background: [GOLD, '#fff', '#a855f7', '#f43f5e'][i % 4], transform: `rotate(${f * (i % 7) * 5}deg)`}} />;
      })}
    </AbsoluteFill>
  );
};

export const D5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Phone bg={`linear-gradient(180deg,${C.violet},${C.violetDeep})`}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 84, color: '#fff'}}>
          <div style={{transform: `scale(${popIn(f, 2, 9)})`}}><Gift s={130} color={GOLD} /></div>
          <div style={{fontSize: 52, fontWeight: 800}}>{UI.congrats}</div>
          <div style={{fontSize: 46, fontWeight: 800, color: GOLD, transform: `scale(${popIn(f, 8, 10)})`}}>{UI.won}</div>
          <Cup s={120} />
          <div style={{marginTop: 20}}><FakeQR size={200} /></div>
          <div style={{fontSize: 22, marginTop: 20, textAlign: 'center', padding: '0 34px', lineHeight: 1.35}}>{UI.show}</div>
        </div>
      </Phone>
      <Confetti />
    </>
  );
};

export const D6: React.FC = () => {
  const f = useCurrentFrame();
  const p = popIn(f, 0, 15);
  return (
    <div style={{position: 'absolute', left: 120, width: 840, top: 565, fontFamily: FONT, transform: `translateY(${(1 - p) * 140}px) scale(${0.97 + f * 0.00035})`}}>
      <div style={{background: '#0b0b10', borderRadius: '34px 34px 10px 10px', padding: 16, boxShadow: '0 40px 90px rgba(0,0,0,0.65)'}}>
        <div style={{background: '#f7f5fb', borderRadius: 18, height: 648, padding: '22px 28px', boxSizing: 'border-box'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontSize: 36, fontWeight: 800, color: '#2a0f47'}}>{UI.dash}</div>
            <div style={{background: GOLD, borderRadius: 14, padding: '0 22px 4px', fontSize: 30, fontWeight: 800, color: '#231503', transform: `rotate(-3deg) scale(${1 + Math.sin(f / 6) * 0.04})`}}>{UI.example}</div>
          </div>
          <div style={{display: 'flex', gap: 20, marginTop: 16}}>
            {[UI.participants, UI.gains].map((l, i) => (
              <div key={l} style={{flex: 1, background: '#fff', borderRadius: 18, border: '2px solid #e5def2', padding: '6px 22px'}}>
                <div style={{fontSize: 56, fontWeight: 800, color: '#6b21a8', lineHeight: 1.3}}>{Math.round(Number(UI.stats[i]) * ramp(f, 4, 34))}</div>
                <div style={{fontSize: 24, fontWeight: 600, color: '#4a4460'}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop: 18, background: '#fff', borderRadius: 18, border: '2px solid #e5def2', padding: '6px 20px'}}>
            {[UI.cols, ...UI.rows].map((r, i) => (
              <div key={i} style={{display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', fontSize: i ? 28 : 23, fontWeight: i ? 600 : 800, color: i ? '#1c1730' : '#8a839c', padding: '7px 0', borderTop: i ? '2px solid #eee9f6' : 'none', opacity: i ? popIn(f, 8 + i * 6, 18) : 1}}>
                {r.map((c, k) => <div key={k}>{c}</div>)}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{height: 28, margin: '0 -0px', background: 'linear-gradient(180deg,#c9c9d2,#6d6d78)', borderRadius: '4px 4px 30px 30px'}} />
    </div>
  );
};

export const GiftBubble: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 805, top: 520, width: 150, height: 130, background: C.violet, border: `6px solid ${GOLD}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${Math.sin(f / 7) * 9}px) scale(${popIn(f, 12, 9)})`, boxShadow: '0 16px 36px rgba(0,0,0,0.5)'}}>
      <Gift s={86} color={GOLD} />
      <div style={{position: 'absolute', left: 14, bottom: -26, borderTop: `28px solid ${GOLD}`, borderRight: '28px solid transparent'}} />
    </div>
  );
};

/** finger tap on the phone screen */
export const Tap: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 12) return null;
  const come = ramp(f, at - 8, at);
  const ring = ramp(f, at, at + 12);
  return (
    <>
      <div style={{position: 'absolute', left: x - 30 - 80 * ring, top: y - 30 - 80 * ring, width: 60 + 160 * ring, height: 60 + 160 * ring, borderRadius: '50%', border: `8px solid ${C.gold}`, boxSizing: 'border-box', opacity: f >= at ? 1 - ring : 0}} />
      <div style={{position: 'absolute', left: x - 36 + 90 * (1 - come), top: y - 36 + 130 * (1 - come), width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.75)', border: '5px solid rgba(40,20,60,0.7)', boxSizing: 'border-box', transform: `scale(${f >= at && f < at + 4 ? 0.78 : 1})`, opacity: 1 - ramp(f, at + 7, at + 12)}} />
    </>
  );
};
