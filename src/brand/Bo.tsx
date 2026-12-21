import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';
import { useReduce } from '../motion/hooks';
import { ease } from '../motion/motion';

export type BoState = 'idle' | 'listening' | 'thinking' | 'happy' | 'proud' | 'oops' | 'sleepy' | 'celebrating' | 'waving';
export const BO_STATES: BoState[] = ['idle', 'listening', 'thinking', 'happy', 'proud', 'oops', 'sleepy', 'celebrating', 'waving'];
const INK = '#2B2340', CHEEK = '#FF7A59', ORANGE = '#F7931E';
export type TeacherKind = 'penguin' | 'owl' | 'fox' | 'octopus' | 'robot' | 'cat';
type Look = { name: string; role: string; body: string; belly: string; arm: string; feet: string };
/** Bo the penguin is the main mascot; the others teach their own units. All drawn for ByMe. */
export const TEACHERS: Record<TeacherKind, Look> = {
  penguin: { name: 'Bo', role: 'Your guide', body: '#3D5594', belly: '#FFFFFF', arm: '#2E4278', feet: ORANGE },
  owl: { name: 'Hoot', role: 'Values & types', body: '#9A6B45', belly: '#F6E6CC', arm: '#7E5536', feet: ORANGE },
  fox: { name: 'Fenn', role: 'Text & logic', body: '#F27A2E', belly: '#FFF4E8', arm: '#D6631C', feet: '#3A2A22' },
  octopus: { name: 'Inka', role: 'Loops & lists', body: '#A768EE', belly: '#E3CCFF', arm: '#8E50D8', feet: '#8E50D8' },
  robot: { name: 'Bit', role: 'Functions & types', body: '#93A9C2', belly: '#E2EAF3', arm: '#72879F', feet: '#55657A' },
  cat: { name: 'Miso', role: 'Patterns & closures', body: '#F2B544', belly: '#FFF6DE', arm: '#DB9A24', feet: '#DB9A24' },
};
export const TEACHER_ORDER: TeacherKind[] = ['penguin', 'owl', 'fox', 'octopus', 'robot', 'cat'];
/** Which teacher leads a unit: Bo leads unit 1, then the others in turn. */
export const teacherFor = (unitIndex: number): TeacherKind => TEACHER_ORDER[((unitIndex % TEACHER_ORDER.length) + TEACHER_ORDER.length) % TEACHER_ORDER.length];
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

/** Bo the penguin, and the other ByMe teachers. Same body and expressions, different species details. */
export function Bo({ state = 'idle', size = 96, animated = true, className, kind = 'penguin' }: { state?: BoState; size?: 48 | 96 | 120 | 160 | number; animated?: boolean; className?: string; sweat?: boolean; kind?: TeacherKind }) {
  const t = TEACHERS[kind]; const who = kind === 'penguin' ? 'Bo, the ByMe penguin' : `${t.name} the ${kind}, a ByMe teacher`;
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
    <motion.svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} role="img" aria-label={`${who}, is ${label[state]}`} className={className}
      initial={live ? { y: -40, opacity: 0 } : false} animate={live ? { y: 0, opacity: 1 } : undefined} transition={{ type: 'spring', stiffness: 300, damping: 14, mass: .9 }}>
      <title>{`${who}, is ${label[state]}`}</title>
      <ellipse cx={60} cy={124} rx={36} ry={5} fill={INK} opacity={.15} />
      <motion.g animate={ctl} style={{ transformOrigin: '60px 118px', transformBox: 'view-box' as any }}>
        <g style={live ? { animation: 'bm-float 2.2s ease-in-out infinite', transformOrigin: '60px 118px' } : undefined}>
          {kind === 'octopus'
            ? [22, 40, 60, 80, 98].map((x, i) => <path key={x} d={`M${x} 100 q${i % 2 ? 6 : -6} 12 ${i % 2 ? -2 : 2} 18`} stroke={t.arm} strokeWidth={9} strokeLinecap="round" fill="none" style={live ? { transformOrigin: `${x}px 100px`, animation: `bm-sway ${1.4 + i * .15}s ease-in-out infinite` } : undefined} />)
            : <><ellipse cx={44} cy={115} rx={11} ry={6} fill={t.feet} stroke={INK} strokeWidth={3} /><ellipse cx={76} cy={115} rx={11} ry={6} fill={t.feet} stroke={INK} strokeWidth={3} /></>}
          <Behind kind={kind} t={t} live={live} />
          <g style={{ transformOrigin: '16px 80px', transform: `rotate(${armL}deg)`, transition: 'transform .3s' }}>{kind === 'penguin' ? <path d="M20 64 C4 76 0 98 6 110 C14 102 22 88 24 72 Z" fill={t.arm} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : <ellipse cx={11} cy={84} rx={8} ry={13} fill={t.arm} stroke={INK} strokeWidth={3} />}</g>
          <g style={{ transformOrigin: '104px 80px', transform: `rotate(${armR}deg)`, transition: 'transform .3s', animation: live && (wave || state === 'celebrating') ? 'bm-wave-arm .5s ease-in-out infinite alternate' : undefined }}>{kind === 'penguin' ? <path d="M100 64 C116 76 120 98 114 110 C106 102 98 88 96 72 Z" fill={t.arm} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : <ellipse cx={109} cy={84} rx={8} ry={13} fill={t.arm} stroke={INK} strokeWidth={3} />}</g>
          {kind === 'penguin' && <path d="M60 30 C50 20 58 8 70 13 C62 15 62 22 68 28" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" style={live ? { transformOrigin: '60px 30px', animation: 'bm-sway 1.8s ease-in-out infinite' } : undefined} />}
          {kind === 'penguin' ? <path d="M60 18 C90 18 104 46 104 78 C104 106 86 120 60 120 C34 120 16 106 16 78 C16 46 30 18 60 18 Z" fill={t.body} stroke={INK} strokeWidth={3.5} /> : <ellipse cx={60} cy={72} rx={49} ry={46} fill={t.body} stroke={INK} strokeWidth={3.5} />}
          <Face kind={kind} t={t} />
          <text x={60} y={104} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={13} fill={INK} opacity={.55}>{'{ }'}</text>
          <circle cx={30} cy={80} r={6} fill={CHEEK} opacity={.5} /><circle cx={90} cy={80} r={6} fill={CHEEK} opacity={.5} />
          <g style={live ? { animation: 'bm-blink 4s infinite', transformOrigin: '60px 60px' } : undefined}><Eyes s={state} /></g>
          {kind === 'penguin' ? <Beak s={state} /> : <Mouth s={state} />}
          <Front kind={kind} />
          {state === 'proud' && [[22, 26, 6], [98, 22, 5], [84, 8, 4], [36, 8, 4]].map(([x, y, r], i) => <motion.polygon key={i} points={star(x, y, r)} fill="#F7931E" initial={live ? { scale: 0 } : false} animate={live ? { scale: [0, 1.2, 1] } : undefined} transition={{ delay: i * .08, duration: .7 }} style={{ transformOrigin: `${x}px ${y}px` }} />)}
          {state === 'oops' && <motion.path d="M98 36 q6 9 0 14 q-6 -5 0 -14z" fill="#7DD3FC" stroke={INK} strokeWidth={1.5} initial={{ y: 0, opacity: 1 }} animate={live ? { y: 14, opacity: 0 } : { opacity: 1 }} transition={{ duration: .6, ease: 'easeIn' }} />}
          {state === 'sleepy' && ['z', 'Z', 'z'].map((c, i) => <text key={i} x={96} y={30} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={11 + i * 3} fill="#5B4CFF" style={live ? { animation: `bm-zzz 1.8s ${i * .6}s infinite`, opacity: 0 } : { opacity: .8 }}>{c}</text>)}
          {state === 'thinking' && [0, 1, 2].map(i => <circle key={i} cx={88 + i * 9} cy={14} r={2.8} fill={INK} opacity={.6} style={live ? { animation: `bm-dots 900ms ${i * 300}ms infinite` } : undefined} />)}
        </g>
      </motion.g>
    </motion.svg>
  );
}

/** Parts drawn behind the body: ears, tufts, antenna. */
function Behind({ kind, t, live }: { kind: TeacherKind; t: Look; live: boolean }) {
  switch (kind) {
    case 'owl': return <><path d="M22 42 L20 14 L42 32 Z" fill={t.arm} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M98 42 L100 14 L78 32 Z" fill={t.arm} stroke={INK} strokeWidth={3} strokeLinejoin="round" /></>;
    case 'fox': return <><path d="M20 46 L22 6 L52 30 Z" fill={t.body} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M100 46 L98 6 L68 30 Z" fill={t.body} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M24 20 L23 9 L33 17 Z" fill="#3A2A22" /><path d="M96 20 L97 9 L87 17 Z" fill="#3A2A22" /></>;
    case 'cat': return <><path d="M20 48 L24 12 L50 30 Z" fill={t.body} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M100 48 L96 12 L70 30 Z" fill={t.body} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M27 34 L28 20 L39 29 Z" fill="#FF9FB2" /><path d="M93 34 L92 20 L81 29 Z" fill="#FF9FB2" /></>;
    case 'robot': return <><line x1={60} y1={26} x2={60} y2={8} stroke={INK} strokeWidth={3} /><circle cx={60} cy={8} r={6} fill="#FFC93C" stroke={INK} strokeWidth={2.5} style={live ? { animation: 'bm-blink 2s infinite', transformOrigin: '60px 8px' } : undefined} /></>;
    default: return null;
  }
}
/** Face and belly patch on top of the body. */
function Face({ kind, t }: { kind: TeacherKind; t: Look }) {
  switch (kind) {
    case 'penguin': return <><path d="M60 50 C54 40 44 37 37 40 C27 44 24 56 27 68 C22 80 24 100 34 110 C42 117 52 118 60 118 C68 118 78 117 86 110 C96 100 98 80 93 68 C96 56 93 44 83 40 C76 37 66 40 60 50 Z" fill={t.belly} /></>;
    case 'owl': return <><ellipse cx={60} cy={92} rx={28} ry={22} fill={t.belly} /><circle cx={45} cy={60} r={18} fill={t.belly} /><circle cx={75} cy={60} r={18} fill={t.belly} /></>;
    case 'fox': return <path d="M22 66 C34 70 46 78 60 96 C74 78 86 70 98 66 C100 100 82 116 60 116 C38 116 20 100 22 66 Z" fill={t.belly} />;
    case 'robot': return <><rect x={26} y={42} width={68} height={52} rx={16} fill="#D8F1FF" stroke={INK} strokeWidth={3} /><circle cx={22} cy={100} r={3} fill={INK} /><circle cx={98} cy={100} r={3} fill={INK} /></>;
    default: return <ellipse cx={60} cy={93} rx={27} ry={18} fill={t.belly} />;
  }
}
/** Small details in front: beaks, noses, whiskers. */
function Front({ kind }: { kind: TeacherKind }) {
  switch (kind) {
    case 'owl': return <path d="M53 73 L60 68 L67 73 L60 79 Z" fill={ORANGE} stroke={INK} strokeWidth={2} strokeLinejoin="round" />;
    case 'fox': case 'cat': return <><ellipse cx={60} cy={74} rx={4.5} ry={3.5} fill={INK} />{kind === 'cat' && <g stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={.7}><line x1={20} y1={76} x2={36} y2={78} /><line x1={20} y1={84} x2={36} y2={82} /><line x1={100} y1={76} x2={84} y2={78} /><line x1={100} y1={84} x2={84} y2={82} /></g>}</>;
    default: return null;
  }
}

/** Penguin beak: closed when calm, open when happy or surprised. */
function Beak({ s }: { s: BoState }) {
  const open = s === 'happy' || s === 'proud' || s === 'waving' || s === 'celebrating' || s === 'oops';
  if (!open) return <path d="M48 76 Q60 66 72 76 Q60 86 48 76 Z" fill={ORANGE} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
  const drop = s === 'oops' ? 8 : s === 'celebrating' ? 16 : 13;
  return <g strokeLinejoin="round">
    <path d={`M50 80 Q60 ${80 + drop + 6} 70 80 Z`} fill="#7A2E1F" />
    <path d={`M52 81 Q60 ${80 + drop} 68 81 Q60 ${86} 52 81 Z`} fill="#FF7A8A" />
    <path d={`M48 77 Q60 ${80 + drop + 8} 72 77`} fill="none" stroke={INK} strokeWidth={2.5} />
    <path d="M46 77 Q60 64 74 77 Q60 82 46 77 Z" fill={ORANGE} stroke={INK} strokeWidth={2.5} />
    <path d={`M50 81 Q60 ${80 + drop + 7} 70 81 L67 80 Q60 ${80 + drop + 3} 53 80 Z`} fill={ORANGE} stroke={INK} strokeWidth={2} />
  </g>;
}
