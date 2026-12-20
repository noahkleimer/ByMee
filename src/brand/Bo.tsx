import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';
import { useReduce } from '../motion/hooks';
import { ease } from '../motion/motion';

export type BoState = 'idle' | 'listening' | 'thinking' | 'happy' | 'proud' | 'oops' | 'sleepy' | 'celebrating' | 'waving';
export const BO_STATES: BoState[] = ['idle', 'listening', 'thinking', 'happy', 'proud', 'oops', 'sleepy', 'celebrating', 'waving'];
const INK = '#2B2340', YEL = '#FFC93C', BELLY = '#FFE79A', FEET = '#F7931E', CHEEK = '#FF7A59';
const label: Record<BoState, string> = { idle: 'idle', listening: 'listening', thinking: 'thinking', happy: 'happy', proud: 'proud', oops: 'surprised', sleepy: 'sleepy', celebrating: 'celebrating', waving: 'waving hello' };
const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`; }).join(' ');
const LX = 45, RX = 75, EY = 60;

function Eyes({ s }: { s: BoState }) {
  const open = (cx: number, big = 0, px = 0, py = 0) => <g key={cx}><ellipse cx={cx} cy={EY} rx={11 + big} ry={13 + big} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={cx + px} cy={EY + py} r={6} fill={INK} /><circle cx={cx + px + 2} cy={EY + py - 2.4} r={2} fill="#fff" /></g>;
  const arc = (cx: number) => <path key={cx} d={`M${cx - 9} ${EY + 4} Q${cx} ${EY - 11} ${cx + 9} ${EY + 4}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />;
  switch (s) {
    case 'happy': case 'proud': case 'waving': return <>{arc(LX)}{arc(RX)}</>;
    case 'listening': return <>{open(LX, 1.5)}{open(RX, 1.5)}</>;
    case 'thinking': return <>{open(LX, 0, 4, -5)}{open(RX, 0, 4, -5)}<path d="M33 41 Q45 34 55 40" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" /></>;
    case 'oops': return <>{open(LX, 1.5, 0, 0)}{open(RX, 1.5, 0, 0)}<circle cx={LX} cy={EY} r={3} fill={INK} /><circle cx={RX} cy={EY} r={3} fill={INK} /></>;
    case 'sleepy': return <>{[LX, RX].map(cx => <path key={cx} d={`M${cx - 9} ${EY} Q${cx} ${EY + 8} ${cx + 9} ${EY}`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />)}</>;
    case 'celebrating': return <><polygon points={star(LX, EY, 12)} fill={INK} /><polygon points={star(RX, EY, 12)} fill={INK} /></>;
    default: return <>{open(LX, 0, 0, 1)}{open(RX, 0, 0, 1)}</>;
  }
}
function Mouth({ s }: { s: BoState }) {
  switch (s) {
    case 'happy': case 'proud': case 'waving': return <g><path d="M47 80 Q60 98 73 80 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M53 88 Q60 94 67 88 Q60 84 53 88Z" fill="#FF7A8A" /></g>;
    case 'celebrating': return <g><path d="M44 78 Q60 104 76 78 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M51 91 Q60 99 69 91 Q60 85 51 91Z" fill="#FF7A8A" /></g>;
    case 'oops': return <ellipse cx={60} cy={86} rx={5} ry={6.5} fill={INK} />;
    case 'thinking': return <path d="M52 86 Q58 83 68 87" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />;
    case 'sleepy': return <ellipse cx={60} cy={85} rx={4} ry={3} fill={INK} />;
    default: return <path d="M51 82 Q60 90 69 82" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />;
  }
}

/** Bo: the ByMe dot, come to life. A round yellow creature with a curl on its head and a {} badge on its belly. */
export function Bo({ state = 'idle', size = 96, animated = true, className }: { state?: BoState; size?: 48 | 96 | 120 | 160 | number; animated?: boolean; className?: string; sweat?: boolean }) {
  const reduce = useReduce(); const live = animated && !reduce; const ctl = useAnimation();
  useEffect(() => {
    if (!live) return;
    if (state === 'happy' || state === 'proud') ctl.start({ y: [0, -18, 0], scaleY: [1, 1, .92, 1], transition: { duration: .48, ease: ease.bounce as any } });
    else if (state === 'oops') ctl.start({ x: [0, -4, 4, -4, 4, 0], transition: { duration: .36 } });
    else if (state === 'celebrating') ctl.start({ y: [0, -28, 0], rotate: [0, 360], transition: { duration: .7 } });
    else if (state === 'listening') ctl.start({ rotate: 4, transition: { duration: .24 } });
    else if (state === 'thinking') ctl.start({ rotate: -6, transition: { duration: .24 } });
    else ctl.start({ rotate: 0, x: 0, y: 0, scaleX: 1, scaleY: 1, transition: { duration: .2 } });
  }, [state, live, ctl]);
  const up = state === 'celebrating' || state === 'proud'; const wave = state === 'waving';
  const armL = up ? -150 : state === 'happy' ? -25 : state === 'oops' ? -60 : 10; const armR = up ? 150 : wave ? 140 : state === 'happy' ? 25 : state === 'oops' ? 60 : -10;
  return (
    <motion.svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} role="img" aria-label={`Bo, the ByMe mascot, is ${label[state]}`} className={className}
      initial={live ? { y: -40, opacity: 0 } : false} animate={live ? { y: 0, opacity: 1 } : undefined} transition={{ type: 'spring', stiffness: 300, damping: 14, mass: .9 }}>
      <title>{`Bo, the ByMe mascot, is ${label[state]}`}</title>
      <ellipse cx={60} cy={124} rx={36} ry={5} fill={INK} opacity={.15} />
      <motion.g animate={ctl} style={{ transformOrigin: '60px 118px', transformBox: 'view-box' as any }}>
        <g style={live ? { animation: 'bm-float 2.2s ease-in-out infinite', transformOrigin: '60px 118px' } : undefined}>
          <ellipse cx={44} cy={115} rx={11} ry={6} fill={FEET} stroke={INK} strokeWidth={3} /><ellipse cx={76} cy={115} rx={11} ry={6} fill={FEET} stroke={INK} strokeWidth={3} />
          <g style={{ transformOrigin: '16px 80px', transform: `rotate(${armL}deg)`, transition: 'transform .3s' }}><ellipse cx={11} cy={84} rx={8} ry={13} fill={YEL} stroke={INK} strokeWidth={3} /></g>
          <g style={{ transformOrigin: '104px 80px', transform: `rotate(${armR}deg)`, transition: 'transform .3s', animation: live && (wave || state === 'celebrating') ? 'bm-wave-arm .5s ease-in-out infinite alternate' : undefined }}><ellipse cx={109} cy={84} rx={8} ry={13} fill={YEL} stroke={INK} strokeWidth={3} /></g>
          <path d="M60 30 C50 20 58 8 70 13 C62 15 62 22 68 28" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" style={live ? { transformOrigin: '60px 30px', animation: 'bm-sway 1.8s ease-in-out infinite' } : undefined} />
          <ellipse cx={60} cy={72} rx={49} ry={46} fill={YEL} stroke={INK} strokeWidth={3.5} />
          <ellipse cx={60} cy={93} rx={27} ry={18} fill={BELLY} />
          <text x={60} y={104} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={13} fill={INK} opacity={.55}>{'{ }'}</text>
          <circle cx={26} cy={78} r={6} fill={CHEEK} opacity={.55} /><circle cx={94} cy={78} r={6} fill={CHEEK} opacity={.55} />
          <g style={live ? { animation: 'bm-blink 4s infinite', transformOrigin: '60px 60px' } : undefined}><Eyes s={state} /></g>
          <Mouth s={state} />
          {state === 'proud' && [[22, 26, 6], [98, 22, 5], [84, 8, 4], [36, 8, 4]].map(([x, y, r], i) => <motion.polygon key={i} points={star(x, y, r)} fill="#F7931E" initial={live ? { scale: 0 } : false} animate={live ? { scale: [0, 1.2, 1] } : undefined} transition={{ delay: i * .08, duration: .7 }} style={{ transformOrigin: `${x}px ${y}px` }} />)}
          {state === 'oops' && <motion.path d="M98 36 q6 9 0 14 q-6 -5 0 -14z" fill="#7DD3FC" stroke={INK} strokeWidth={1.5} initial={{ y: 0, opacity: 1 }} animate={live ? { y: 14, opacity: 0 } : { opacity: 1 }} transition={{ duration: .6, ease: 'easeIn' }} />}
          {state === 'sleepy' && ['z', 'Z', 'z'].map((c, i) => <text key={i} x={96} y={30} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={11 + i * 3} fill="#5B4CFF" style={live ? { animation: `bm-zzz 1.8s ${i * .6}s infinite`, opacity: 0 } : { opacity: .8 }}>{c}</text>)}
          {state === 'thinking' && [0, 1, 2].map(i => <circle key={i} cx={88 + i * 9} cy={14} r={2.8} fill={INK} opacity={.6} style={live ? { animation: `bm-dots 900ms ${i * 300}ms infinite` } : undefined} />)}
        </g>
      </motion.g>
    </motion.svg>
  );
}
