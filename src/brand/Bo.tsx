import { motion, useAnimation } from 'framer-motion';
import { useReduce } from '../motion/hooks';
import { useEffect } from 'react';
import { ease } from '../motion/motion';

export type BoState = 'idle' | 'listening' | 'thinking' | 'happy' | 'proud' | 'oops' | 'sleepy' | 'celebrating' | 'waving';
export const BO_STATES: BoState[] = ['idle', 'listening', 'thinking', 'happy', 'proud', 'oops', 'sleepy', 'celebrating', 'waving'];
const INK = '#1B1640';
const label: Record<BoState, string> = { idle: 'idle', listening: 'listening', thinking: 'thinking', happy: 'happy', proud: 'proud', oops: 'surprised', sleepy: 'sleepy', celebrating: 'celebrating', waving: 'waving hello' };
const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`; }).join(' ');

function Face({ s }: { s: BoState }) {
  const L = 48, R = 72, Y = 68;
  const eye = (cx: number, ry = 9, rx = 7) => <g className="bo-eye" key={cx}><ellipse cx={cx} cy={Y} rx={rx} ry={ry} fill={INK} /><circle cx={cx - 2.5} cy={Y - ry * .45} r={2} fill="#fff" /></g>;
  const arc = (cx: number) => <path key={cx} d={`M${cx - 7} ${Y + 3} Q${cx} ${Y - 9} ${cx + 7} ${Y + 3}`} stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />;
  let eyes: JSX.Element, mouth: JSX.Element;
  const smile = <path d="M52 84 Q60 91 68 84" stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />;
  switch (s) {
    case 'listening': eyes = <>{eye(L, 10, 8)}{eye(R, 10, 8)}</>; mouth = smile; break;
    case 'thinking': eyes = <><ellipse cx={L + 1} cy={Y - 1} rx={7} ry={4} fill={INK} />{eye(R + 2, 9)}</>; mouth = <path d="M53 86 H67" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />; break;
    case 'happy': case 'proud': case 'waving': eyes = <>{arc(L)}{arc(R)}</>; mouth = <path d="M50 82 Q60 97 70 82 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />; break;
    case 'oops': eyes = <>{eye(L, 11, 8)}{eye(R, 11, 8)}</>; mouth = <ellipse cx={60} cy={88} rx={4} ry={5} fill={INK} />; break;
    case 'sleepy': eyes = <>{[L, R].map(cx => <path key={cx} d={`M${cx - 7} ${Y} Q${cx} ${Y + 7} ${cx + 7} ${Y}`} stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />)}</>; mouth = <path d="M56 86 Q60 88 64 86" stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />; break;
    case 'celebrating': eyes = <><polygon points={star(L, Y, 9)} fill={INK} /><polygon points={star(R, Y, 9)} fill={INK} /></>; mouth = <path d="M48 82 Q60 100 72 82 Z" fill={INK} />; break;
    default: eyes = <>{eye(L)}{eye(R)}</>; mouth = smile;
  }
  return <>{eyes}{mouth}</>;
}

export function Bo({ state = 'idle', size = 96, animated = true, className, sweat = true }: { state?: BoState; size?: 48 | 96 | 120 | 160 | number; animated?: boolean; className?: string; sweat?: boolean }) {
  const reduce = useReduce();
  const live = animated && !reduce;
  const ctl = useAnimation();
  useEffect(() => {
    if (!live) return;
    if (state === 'happy' || state === 'proud') ctl.start({ y: [0, -18, 0], scaleY: [1, 1, .92, 1], transition: { duration: .48, ease: ease.bounce as any } });
    else if (state === 'oops') ctl.start({ x: [0, -4, 4, -4, 4, 0], scaleX: [1.04, 1, 1, 1, 1, 1], scaleY: [.96, 1, 1, 1, 1, 1], transition: { duration: .36 } });
    else if (state === 'celebrating') ctl.start({ y: [0, -28, 0], rotate: [0, 360], transition: { duration: .7 } });
    else if (state === 'listening') ctl.start({ rotate: 4, transition: { duration: .24 } });
    else if (state === 'thinking') ctl.start({ rotate: 8, transition: { duration: .24 } });
    else ctl.start({ rotate: 0, x: 0, y: 0, scaleX: 1, scaleY: 1, transition: { duration: .2 } });
  }, [state, live, ctl]);
  const cheek = state === 'happy' || state === 'proud' || state === 'celebrating' ? .6 : .45;
  return (
    <motion.svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} role="img" aria-label={`Bo, the ByMe mascot, is ${label[state]}`} className={className}
      initial={live ? { y: -40, opacity: 0 } : false} animate={live ? { y: 0, opacity: 1 } : undefined} transition={{ type: 'spring', stiffness: 300, damping: 14, mass: .9 }}>
      <title>{`Bo, the ByMe mascot, is ${label[state]}`}</title>
      <defs><linearGradient id="bo-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8B7CFF" /><stop offset="1" stopColor="#5B4CFF" /></linearGradient></defs>
      <ellipse cx={60} cy={124} rx={40} ry={6} fill={INK} opacity={.14} />
      <motion.g animate={ctl} style={{ transformOrigin: '60px 118px', transformBox: 'view-box' as any }}>
        <g style={live ? { animation: 'bm-float 2.2s ease-in-out infinite', transformOrigin: '60px 118px' } : undefined}>
          {/* tail: keyboard key */}
          <g style={{ transformOrigin: '92px 100px', animation: live ? (state === 'waving' ? 'bm-tail .5s ease-in-out infinite' : 'bm-tail .9s ease-in-out infinite') : undefined }}>
            <rect x={92} y={92} width={20} height={20} rx={4} fill="#E7E5F2" stroke={INK} strokeWidth={2} strokeOpacity={.85} />
            <text x={102} y={106} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={13} fill={INK}>]</text>
          </g>
          {/* antenna */}
          <g style={{ transformOrigin: '60px 24px', animation: live ? 'bm-sway 1.8s ease-in-out infinite' : undefined }}>
            <line x1={60} y1={24} x2={60} y2={9} stroke={INK} strokeWidth={2} strokeLinecap="round" />
            <circle cx={60} cy={8} r={5} fill="#FFC93C" stroke={INK} strokeWidth={1.2} strokeOpacity={.6} />
          </g>
          <circle cx={60} cy={72} r={50} fill="url(#bo-body)" stroke={INK} strokeOpacity={.85} strokeWidth={3} />
          <circle cx={36} cy={82} r={6} fill="#FF8FB1" opacity={cheek} /><circle cx={84} cy={82} r={6} fill="#FF8FB1" opacity={cheek} />
          <g style={live ? { animation: 'bm-blink 4s infinite', transformOrigin: '60px 68px' } : undefined}><Face s={state} /></g>
          {state === 'proud' && [[28, 22, 6], [96, 20, 5], [82, 8, 4], [40, 6, 4]].map(([x, y, r], i) =>
            <motion.polygon key={i} points={star(x, y, r)} fill="#FFC93C" initial={live ? { scale: 0 } : false} animate={live ? { scale: [0, 1.2, 1], opacity: [0, 1, .9] } : undefined} transition={{ delay: i * .08, duration: .7 }} style={{ transformOrigin: `${x}px ${y}px` }} />)}
          {state === 'oops' && sweat && <motion.path d="M96 46 q5 8 0 12 q-5 -4 0 -12z" fill="#7DD3FC" initial={{ y: 0, opacity: 1 }} animate={live ? { y: 14, opacity: 0 } : { opacity: 1 }} transition={{ duration: .6, ease: 'easeIn' }} />}
          {state === 'sleepy' && ['z', 'Z', 'z'].map((c, i) => <text key={i} x={92} y={30} fontFamily="Fredoka, sans-serif" fontWeight={500} fontSize={11 + i * 2} fill="#5B4CFF" style={live ? { animation: `bm-zzz 1.8s ${i * .6}s infinite`, opacity: 0 } : { opacity: .8 }}>{c}</text>)}
          {state === 'thinking' && [0, 1, 2].map(i => <circle key={i} cx={86 + i * 8} cy={12} r={2.4} fill={INK} opacity={.5} style={live ? { animation: `bm-dots 900ms ${i * 300}ms infinite` } : undefined} />)}
        </g>
      </motion.g>
    </motion.svg>
  );
}
