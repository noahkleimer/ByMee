import { MPath } from '../motion/motion';
import { motion } from 'framer-motion';
import { useReduce } from '../motion/hooks';
import { useState } from 'react';
import { spring } from '../motion/motion';

export const INK = '#1B1640', PRIMARY = '#5B4CFF', ACCENT = '#FFC93C';
/** The Open Bracket Mark (A5): rounded "b" + dot ("you") + closing bracket. 512 artboard, 64 safe padding, 56 stroke. */
const B_STEM = 'M92 92 V420';
const B_BOWL = 'M92 322 C92 262 130 236 166 236 C214 236 244 274 244 328 C244 380 212 420 166 420 C128 420 92 396 92 350';
const BRACKET = 'M372 92 C402 92 402 118 402 150 V222 C402 242 410 256 420 256 C410 256 402 270 402 290 V362 C402 394 402 420 372 420';

export function Mark({ variant = 'full', size = 48, animate = false, loop = false, title = 'ByMe' }:
  { variant?: 'full' | 'mono' | 'reversed' | 'plain'; size?: number; animate?: boolean; loop?: boolean; title?: string }) {
  const stroke = variant === 'reversed' ? '#fff' : variant === 'mono' ? INK : 'var(--bm-ink-900)';
  const dot = variant === 'mono' ? INK : ACCENT;
  const reduce = useReduce();
  const a = animate && !reduce;
  const draw = (delay: number, d: number) => a ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { delay, duration: d, ease: [0.33, 1, 0.68, 1] as any } } : {};
  const common = { fill: 'none', stroke, strokeWidth: 56, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} role="img" aria-label={title} className={loop ? 'logo-loader' : undefined}>
      <title>{title}</title>
      <motion.g style={{ transformOrigin: '50% 50%', animation: loop ? 'bm-breathe 1.2s ease-in-out infinite' : undefined }}>
        <MPath d={B_STEM} {...common} {...draw(0, .45)} />
        <MPath d={B_BOWL} {...common} {...draw(.2, .55)} />
        <MPath d={BRACKET} {...common} {...draw(.3, .45)} />
      </motion.g>
      <g style={loop ? { animation: 'bm-bounce-dot 600ms ease-in-out infinite' } : undefined}>
        {a && <motion.circle cx={312} cy={256} r={28} fill="none" stroke={ACCENT} strokeWidth={6} initial={{ scale: 1, opacity: 0 }} animate={{ scale: 2.2, opacity: [0, .8, 0] }} transition={{ delay: 1, duration: .5 }} style={{ transformOrigin: '312px 256px' }} />}
        <motion.circle cx={312} cy={256} r={28} fill={dot}
          {...(a ? { initial: { scale: 0 }, animate: { scale: [0, 1.2, 1] }, transition: { delay: 1, duration: .25 } } : {})} style={{ transformOrigin: '312px 256px' }} />
      </g>
    </svg>
  );
}

/** Wordmark: B,y in ink; M,e in primary (A5). Plus Jakarta Sans 800, -2% tracking. */
export function Wordmark({ size = 28, reversed = false, animate = false }: { size?: number; reversed?: boolean; animate?: boolean }) {
  const letters = [['B', 0], ['y', 0], ['M', 1], ['e', 1]] as const;
  const reduce = useReduce();
  return (
    <span aria-hidden="true" style={{ fontFamily: 'var(--bm-font-display)', fontWeight: 800, fontSize: size, letterSpacing: '-.02em', lineHeight: 1, display: 'inline-flex' }}>
      {letters.map(([c, p], i) => (
        <motion.span key={i} style={{ color: p ? (reversed ? '#fff' : PRIMARY) : (reversed ? '#fff' : 'var(--bm-ink-900)') }}
          {...(animate && !reduce ? { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { delay: 1.25 + i * .04 } } : {})}>{c}</motion.span>
      ))}
    </span>
  );
}

/** Horizontal lockup. Hover: dot wobble (A7.7). */
export function Lockup({ height = 36, stacked = false, reversed = false, animate = false }: { height?: number; stacked?: boolean; reversed?: boolean; animate?: boolean }) {
  const [w, setW] = useState(0);
  const markH = height * 1.25;
  return (
    <span aria-label="ByMe" role="img" style={{ display: 'inline-flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', gap: stacked ? 8 : 8 }}
      onMouseEnter={() => setW(k => k + 1)}>
      <motion.span key={w} animate={w ? { rotate: [0, -6, 6, 0] } : {}} transition={{ duration: .35 }} style={{ display: 'inline-flex' }}>
        <Mark size={markH} variant={reversed ? 'reversed' : 'full'} animate={animate} />
      </motion.span>
      <Wordmark size={height} reversed={reversed} animate={animate} />
    </span>
  );
}

/** Full-page loader (C17): logo loop + rotating phrases (F9.5). */
export function LogoLoader({ phrases = ['Building your path…', 'Picking the right practice…', 'Checking every answer…'] }: { phrases?: string[] }) {
  const [i, setI] = useState(0);
  useInterval(() => setI(n => (n + 1) % phrases.length), 1600);
  return (
    <div role="status" aria-live="polite" style={{ display: 'grid', placeItems: 'center', gap: 16, padding: 32 }}>
      <Mark size={96} loop />
      <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.gentle} className="h4" style={{ margin: 0 }}>{phrases[i]}</motion.p>
    </div>
  );
}
import { useEffect, useRef } from 'react';
export function useInterval(fn: () => void, ms: number) {
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => { const id = setInterval(() => ref.current(), ms); return () => clearInterval(id); }, [ms]);
}
