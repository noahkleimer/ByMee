import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useReduce } from '../motion/hooks';

export type ChestTier = 'wood' | 'steel' | 'royal';
export const TIER_NAME: Record<ChestTier, string> = { wood: 'Wooden chest', steel: 'Steel chest', royal: 'Royal chest' };

const GOLD = { hi: '#FFF0A8', mid: '#FFC93C', lo: '#D28A0A', line: '#7A4604' };
const LOOK = {
  wood: { front: ['#CF8340', '#8E4B1F'], side: ['#8A481D', '#5C2E10'], lid: ['#EFA25C', '#AC602B'], line: '#431F0A', metal: GOLD },
  steel: { front: ['#5487E6', '#2F4C9C'], side: ['#2F4A92', '#1C2D61'], lid: ['#7DA8FF', '#3E62BC'], line: '#121F48', metal: { hi: '#FFFFFF', mid: '#D3DEF3', lo: '#8CA2C9', line: '#35476F' } },
  royal: { front: ['#9457F5', '#5320A8'], side: ['#5623AE', '#341270'], lid: ['#B585FF', '#6D31CC'], line: '#240B52', metal: GOLD },
};

// Closed barrel lid: front face, round end cap on the right, top surface between them.
const LID_FRONT = 'M24 114 V88 C24 66 40 58 56 58 H146 C162 58 178 66 178 88 V114 Z';
const LID_END = 'M178 114 V88 C178 68 166 60 150 58 L182 40 C200 41 214 50 214 68 V92 Z';
const LID_TOP = 'M56 58 L90 40 H182 L150 58 Z';
// Open lid: standing up behind the back edge, seen from inside.
const LID_OPEN = 'M60 92 V40 C60 20 76 12 94 12 H180 C198 12 214 20 214 40 V92 Z';
const COINS: [number, number, number][] = [[78, 101, 0], [106, 97, 1], [136, 100, 0], [166, 96, 1], [188, 95, 0], [62, 108, 1], [92, 108, 0], [122, 106, 1], [152, 108, 0], [178, 104, 1], [110, 90, 0], [140, 88, 1], [126, 82, 0], [74, 112, 0], [108, 114, 1], [142, 113, 0], [168, 110, 1]];

/** The three ByMe chests. `charge` (0 to 3) leaks light through the seam before it opens. */
export function ChestArt({ open = false, size = 200, shine = true, tier = 'wood', charge = 0 }: { open?: boolean; size?: number; shine?: boolean; tier?: ChestTier; charge?: number }) {
  const reduce = useReduce(); const id = useMemo(() => 'ch' + Math.random().toString(36).slice(2, 8), []); const u = (n: string) => `url(#${id}${n})`;
  const t = LOOK[tier], m = t.metal;
  const grad = (n: string, a: string, b: string, x2 = 0, y2 = 1) => <linearGradient id={id + n} x1="0" y1="0" x2={x2} y2={y2}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>;
  const metal = { fill: u('m'), stroke: m.line, strokeWidth: 2.5, strokeLinejoin: 'round' as const };
  const gem = (x: number, y: number, r: number, c: string) => <g key={`${x}-${y}`}><path d={`M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y} Z`} fill={c} stroke={m.line} strokeWidth={2} strokeLinejoin="round" /><path d={`M${x - r * .5} ${y} L${x} ${y - r * .55}`} stroke="#fff" strokeWidth={2} strokeLinecap="round" /></g>;
  const flip = reduce ? { duration: .16 } : { type: 'spring' as const, stiffness: 360, damping: 13 };
  const hinge = { transformOrigin: '137px 92px', transformBox: 'view-box' as const };
  return <svg viewBox="0 0 240 210" width={size} height={size * .875} aria-hidden style={{ overflow: 'visible', display: 'block' }}>
    <defs>
      {grad('f', t.front[0], t.front[1])}{grad('s', t.side[0], t.side[1])}{grad('l', t.lid[0], t.lid[1])}
      <linearGradient id={id + 'm'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={m.hi} /><stop offset=".45" stopColor={m.mid} /><stop offset="1" stopColor={m.lo} /></linearGradient>
      <radialGradient id={id + 'i'} cx=".5" cy=".7" r=".7"><stop offset="0" stopColor="#FFF4BC" /><stop offset=".5" stopColor="#FFB31F" /><stop offset="1" stopColor="#4A1E06" /></radialGradient>
      <linearGradient id={id + 'b'} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFF0A8" stopOpacity=".85" /><stop offset="1" stopColor="#FFF0A8" stopOpacity="0" /></linearGradient>
      <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <clipPath id={id + 'c'}><path d="M24 114 H178 V184 Q178 192 170 192 H32 Q24 192 24 184 Z" /></clipPath>
    </defs>
    <ellipse cx={124} cy={196} rx={106} ry={11} fill="#000" opacity={.3} />

    {open && !reduce && <motion.path d="M62 104 L-20 -110 H260 L182 104 Z" fill={u('b')} initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: [0, 1, .6, .85], scaleY: 1 }} transition={{ duration: .7 }} style={{ transformOrigin: '122px 104px', transformBox: 'view-box' }} />}
    {/* open lid sits behind everything */}
    <motion.g initial={false} animate={{ scaleY: open ? 1 : 0, opacity: open ? 1 : 0 }} transition={{ ...flip, delay: open && !reduce ? .08 : 0 }} style={hinge}>
      <path d={LID_OPEN} fill={u('s')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
      <path d="M72 92 V44 C72 30 84 24 98 24 H176 C190 24 202 30 202 44 V92 Z" fill={t.line} opacity={.55} />
      <path d="M84 24 V92 M190 24 V92" stroke={m.mid} strokeWidth={9} />
    </motion.g>

    {/* opening with its loot */}
    <motion.g initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: .15 }}>
      <path d="M24 114 L60 92 H214 L178 114 Z" fill={u('i')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
      {COINS.map(([x, y, a], i) => <motion.g key={i} initial={false} animate={{ y: open ? 0 : 24, scale: open ? 1 : .4 }} transition={{ ...flip, delay: open && !reduce ? .1 + i * .018 : 0 }} style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}>
        <ellipse cx={x} cy={y + 3} rx={15} ry={7} fill={GOLD.lo} stroke={GOLD.line} strokeWidth={2} />
        <ellipse cx={x} cy={y} rx={15} ry={7} fill={a ? GOLD.mid : '#FFDA5E'} stroke={GOLD.line} strokeWidth={2} />
        <ellipse cx={x} cy={y} rx={7} ry={3} fill="none" stroke={GOLD.hi} strokeWidth={1.5} />
      </motion.g>)}
      {gem(96, 88, 11, '#45D6FF')}{gem(160, 84, 13, tier === 'royal' ? '#FF5A7A' : '#3FE08A')}
    </motion.g>

    {/* body: right side, then front */}
    <path d="M178 114 L214 92 V164 Q214 170 208 174 L178 192 Z" fill={u('s')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
    <path d="M24 114 H178 V184 Q178 192 170 192 H32 Q24 192 24 184 Z" fill={u('f')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
    {tier === 'wood' && <g stroke={t.line} strokeWidth={2.5} opacity={.4}><path d="M24 140 H178 L214 118 M24 166 H178 L214 144" fill="none" /><path d="M70 127 h24 M112 153 h30 M58 180 h18" strokeLinecap="round" /></g>}
    {tier !== 'wood' && <path d="M24 150 H178 L214 128" fill="none" stroke={m.mid} strokeWidth={9} />}
    <rect x={40} y={114} width={18} height={78} {...metal} /><rect x={144} y={114} width={18} height={78} {...metal} />
    <path d="M189 107.3 L202 99.4 V177.6 L189 185.4 Z" {...metal} />
    {[[49, 126], [49, 180], [153, 126], [153, 180]].map(([x, y]) => tier === 'royal' ? gem(x, y, 6, '#45D6FF') : <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} fill={m.hi} stroke={m.line} strokeWidth={1.5} />)}
    <path d="M24 114 H178 L214 92 V101 L178 123 H24 Z" {...metal} />
    {tier !== 'wood' && <g {...metal}><path d="M24 178 h14 v14 h-6 q-8 0 -8 -8 Z" /><path d="M164 178 h14 v6 q0 8 -8 8 h-6 Z" /></g>}

    {shine && !reduce && !open && <g clipPath={u('c')}><motion.rect y={104} width={36} height={100} fill={u('g')} initial={{ x: -60 }} animate={{ x: [-60, 230] }} transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }} style={{ skewX: -18 }} /></g>}

    {/* closed lid folds back around the hinge */}
    <motion.g initial={false} animate={{ scaleY: open ? 0 : 1, opacity: open ? 0 : 1, y: open ? -22 : -charge * 2.5 }} transition={open ? { duration: reduce ? .16 : .12, ease: 'easeIn' } : flip} style={hinge}>
      <path d={LID_TOP} fill={t.lid[0]} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
      <path d={LID_END} fill={u('s')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
      <path d={LID_FRONT} fill={u('l')} stroke={t.line} strokeWidth={4} strokeLinejoin="round" />
      <path d="M40 114 V68 Q48 60 58 59 V114 Z" {...metal} /><path d="M162 114 V68 Q154 60 144 59 V114 Z" {...metal} />
      <path d="M40 68 Q48 60 58 59 L90 41 Q80 43 74 50 Z" {...metal} /><path d="M144 59 Q154 60 162 68 L194 48 Q186 42 178 41 Z" {...metal} />
      <path d="M22 101 H180 V115 H22 Z" {...metal} /><path d="M180 101 L214 81 V94 L180 115 Z" {...metal} />
      <path d="M68 72 Q100 66 134 72" stroke="#fff" strokeOpacity={.35} strokeWidth={6} strokeLinecap="round" fill="none" />
      {tier === 'royal' && <path d="M82 92 L78 70 L90 80 L101 64 L112 80 L124 70 L120 92 Z" {...metal} />}
    </motion.g>

    {/* light through the seam while charging */}
    {!open && charge > 0 && <motion.path d="M26 115 H178 L212 94" fill="none" stroke="#FFF6C0" strokeLinecap="round" initial={false} animate={{ strokeWidth: charge * 3.5, opacity: [.55, 1, .55] }} transition={{ opacity: { duration: .5, repeat: Infinity } }} style={{ filter: `drop-shadow(0 0 ${charge * 6}px #FFD54A)` }} />}

    {/* lock */}
    <motion.g initial={false} animate={open ? { y: 70, rotate: 40, opacity: 0 } : { y: 0, opacity: 1, rotate: charge && !reduce ? [0, -charge * 6, charge * 6, 0] : 0 }} transition={{ duration: open ? .45 : .3 }} style={{ transformOrigin: '101px 100px', transformBox: 'view-box' }}>
      {tier === 'steel' ? <path d="M80 100 H122 V126 Q122 142 101 150 Q80 142 80 126 Z" {...metal} strokeWidth={3} /> : <rect x={81} y={100} width={40} height={42} rx={11} {...metal} strokeWidth={3} />}
      {tier === 'royal' ? gem(101, 121, 12, '#FF5A7A') : <g fill={t.line}><circle cx={101} cy={117} r={6} /><path d="M98 119 L96 132 H106 L104 119 Z" /></g>}
    </motion.g>
  </svg>;
}
