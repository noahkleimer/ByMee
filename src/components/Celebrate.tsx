import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon';
import { Button } from './ui';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { useStore } from '../features/store';
import { dayKey } from '../lib/util';

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** One-shot radial burst of small shapes (stars, dots, diamonds) flying out from the centre. */
export function Burst({ count = 14, colors = ['#FFC93C', '#FF9F1C', '#7B6CFF', '#2BD46B'], radius = 120, size = 10, shape = 'mix', delay = 0, run = true }: { count?: number; colors?: string[]; radius?: number; size?: number; shape?: 'star' | 'dot' | 'gem' | 'mix'; delay?: number; run?: boolean }) {
  const reduce = useReduce();
  const parts = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + rand(-.2, .2); const r = radius * rand(.6, 1.1);
    const kind = shape === 'mix' ? (['star', 'dot', 'gem'] as const)[i % 3] : shape;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, rot: rand(-180, 180), c: colors[i % colors.length], kind, s: size * rand(.7, 1.3) };
  }), [count, radius, size, shape]);
  if (reduce || !run) return null;
  return <span aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none', zIndex: 3 }}>
    {parts.map((p, i) => <motion.span key={i} style={{ position: 'absolute', left: -p.s / 2, top: -p.s / 2, width: p.s, height: p.s, display: 'block' }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }} animate={{ x: p.x, y: p.y, scale: [0, 1.2, .8], opacity: [1, 1, 0], rotate: p.rot }} transition={{ duration: .9, delay: delay + i * .008, ease: [.1, .7, .3, 1] }}>
      {p.kind === 'star' ? <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1l3.1 7.2 7.9.7-6 5.2 1.8 7.7L12 17.8 5.2 21.8 7 14.1 1 8.9l7.9-.7z" fill={p.c} /></svg>
        : p.kind === 'gem' ? <span style={{ display: 'block', width: '100%', height: '100%', background: p.c, transform: 'rotate(45deg)', borderRadius: 2 }} />
          : <span style={{ display: 'block', width: '100%', height: '100%', background: p.c, borderRadius: '50%' }} />}
    </motion.span>)}
  </span>;
}

/** Sparks rising from a fire. */
function Embers({ n = 18 }: { n?: number }) {
  const reduce = useReduce();
  const list = useMemo(() => Array.from({ length: n }, () => ({ x: rand(-90, 90), d: rand(1.6, 3.2), delay: rand(0, 2.5), s: rand(4, 9), drift: rand(-40, 40) })), [n]);
  if (reduce) return null;
  return <div aria-hidden style={{ position: 'absolute', left: '50%', bottom: '18%', width: 0, height: 0 }}>
    {list.map((e, i) => <motion.span key={i} style={{ position: 'absolute', left: e.x, width: e.s, height: e.s, borderRadius: 2, background: i % 3 ? '#FFB547' : '#FFE07A', boxShadow: '0 0 8px #FF9F1C' }}
      initial={{ y: 0, opacity: 0 }} animate={{ y: -260, x: e.drift, opacity: [0, 1, 1, 0], rotate: 180 }} transition={{ duration: e.d, delay: e.delay, repeat: Infinity, ease: 'easeOut' }} />)}
  </div>;
}

/** ByMe streak flame: three layered tongues that flicker independently. */
export function Flame({ size = 200, lit = true }: { size?: number; lit?: boolean }) {
  const reduce = useReduce(); const flick = (d: number, a: number) => (reduce || !lit ? {} : { animate: { scaleY: [1, 1 + a, 1 - a / 2, 1], scaleX: [1, 1 - a / 2, 1 + a / 3, 1] }, transition: { duration: d, repeat: Infinity, ease: 'easeInOut' as const } });
  return <svg viewBox="0 0 200 240" width={size} height={size * 1.2} aria-hidden style={{ overflow: 'visible', filter: lit ? 'drop-shadow(0 0 30px rgba(255,159,28,.55))' : 'grayscale(1) opacity(.5)' }}>
    <defs>
      <linearGradient id="fl-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB547" /><stop offset="1" stopColor="#F26B1D" /></linearGradient>
      <linearGradient id="fl-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE07A" /><stop offset="1" stopColor="#FFA62B" /></linearGradient>
    </defs>
    <ellipse cx={100} cy={232} rx={60} ry={8} fill="#000" opacity={.25} />
    <motion.path d="M100 6 C126 48 176 88 176 150 C176 198 142 228 100 228 C58 228 24 198 24 150 C24 108 52 84 64 52 C74 74 80 86 92 92 C88 62 92 34 100 6 Z" fill="url(#fl-o)" style={{ transformOrigin: '100px 228px' }} {...flick(1.4, .05)} />
    <motion.path d="M100 70 C118 100 146 124 146 160 C146 192 126 212 100 212 C74 212 54 192 54 162 C54 134 72 120 80 98 C88 114 92 122 100 126 C98 106 98 88 100 70 Z" fill="url(#fl-m)" style={{ transformOrigin: '100px 212px' }} {...flick(1.1, .08)} />
    <motion.path d="M100 128 C112 146 124 160 124 178 C124 194 114 204 100 204 C86 204 76 194 76 178 C76 162 90 148 100 128 Z" fill="#FFF6D6" style={{ transformOrigin: '100px 204px' }} {...flick(.9, .1)} />
  </svg>;
}

/** Old number slides up and out, new number drops in. */
export function RollNumber({ from, to, delay = 1 }: { from: number; to: number; delay?: number }) {
  const [v, setV] = useState(from); const reduce = useReduce();
  useEffect(() => { const t = setTimeout(() => setV(to), reduce ? 0 : delay * 1000); return () => clearTimeout(t); }, [to]);
  return <span style={{ display: 'inline-block', position: 'relative', overflow: 'hidden', lineHeight: 1, height: '1em', verticalAlign: 'top' }}>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span key={v} className="num" style={{ display: 'inline-block' }} initial={{ y: '100%', opacity: 0, scale: .6 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={spring.bouncy}>{v}</motion.span>
    </AnimatePresence></span>;
}

/** Full-screen streak moment: flame whooshes in, sparks rise, the count rolls over, the week fills in day by day. */
export function StreakSplash({ count, onDone }: { count: number; onDone: () => void }) {
  const reduce = useReduce(); const days = useStore(s => s.days); const [boom, setBoom] = useState(false);
  useEffect(() => { const t = setTimeout(() => setBoom(true), reduce ? 0 : 1000); return () => clearTimeout(t); }, []);
  const mon = new Date(); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7)); const today = dayKey();
  const week = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((l, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); const k = dayKey(d); return { l, on: !!days[k], today: k === today }; });
  const milestone = count > 1 && (count % 5 === 0 || count === 3 || count === 7);
  return <motion.div className="streaksplash" role="dialog" aria-modal="true" aria-label={`${count} day streak`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <div className="ss-glow" aria-hidden />
    <div className="ss-inner">
      <div style={{ position: 'relative', height: 300, display: 'grid', placeItems: 'end center' }}>
        <Embers />
        <motion.div initial={reduce ? false : { scale: 0, y: 120, rotate: -12 }} animate={{ scale: [0, 1.25, .95, 1], y: 0, rotate: 0 }} transition={{ duration: .9, times: [0, .55, .8, 1], ease: 'easeOut' }} style={{ position: 'relative' }}>
          <Flame size={190} />
          <Burst run={boom} count={22} radius={170} colors={['#FFC93C', '#FF9F1C', '#FFE07A', '#F26B1D']} size={12} />
        </motion.div>
      </div>
      <motion.div className="ss-num" initial={reduce ? false : { opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring.bouncy, delay: .5 }}><RollNumber from={Math.max(0, count - 1)} to={count} delay={1.1} /></motion.div>
      <motion.div className="ss-label" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }}>day streak{milestone ? '!' : ''}</motion.div>
      <div className="ss-week" aria-label="This week">{week.map((d, i) => <div key={d.l} className="ss-day">
        <span className="caption">{d.l}</span>
        <motion.span className={'dot' + (d.on ? ' on' : '') + (d.today ? ' today' : '')} initial={reduce ? false : { scale: 0 }} animate={{ scale: d.today ? [0, 1.4, 1] : 1 }} transition={{ delay: 1.3 + i * .09, ...(d.today ? { duration: .5 } : spring.bouncy) }}>
          {d.on && <Icon name="check" size={16} stroke={3.5} />}{d.today && <Burst run={boom} count={10} radius={40} size={6} colors={['#FFC93C', '#FF9F1C']} delay={1.4 + i * .09} />}
        </motion.span></div>)}</div>
      <motion.p className="ss-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>{count === 1 ? 'Your fire is lit. Come back tomorrow to keep it going.' : `That is ${count} days in a row. Keep it burning tomorrow.`}</motion.p>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 1.2 }} style={{ width: '100%', maxWidth: 360 }}>
        <Button lg block variant="accent" onClick={onDone}>Keep my fire alive</Button></motion.div>
    </div>
  </motion.div>;
}
