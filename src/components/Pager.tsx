// The swipe engine: the card follows your finger, the next one rises underneath, and a spring settles it.
// Only transforms and opacity move, so it stays smooth.
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { useReduce } from '../motion/hooks';

const SPRING = { type: 'spring', stiffness: 300, damping: 34, mass: .85, restDelta: .0005 } as const;

function Slide({ i, pos, active, children }: { i: number; pos: MotionValue<number>; active: boolean; children: ReactNode }) {
  const d = (p: number) => Math.min(Math.abs(i - p), 1);
  const y = useTransform(pos, p => `${(i - p) * 100}%`);
  const scale = useTransform(pos, p => 1 - d(p) * .1);
  const opacity = useTransform(pos, p => 1 - d(p) * .45);
  const borderRadius = useTransform(pos, p => Math.min(d(p) * 4, 1) * 34);
  const visibility = useTransform(pos, p => Math.abs(i - p) < 1.4 ? 'visible' as const : 'hidden' as const);
  return <motion.section className="fslide" style={{ y, scale, opacity, borderRadius, visibility }} aria-hidden={!active} {...(active ? {} : { inert: '' } as object)}>{children}</motion.section>;
}

export function Pager<T extends { key: number }>({ items, index, onIndex, render }: { items: T[]; index: number; onIndex: (i: number) => void; render: (item: T, i: number) => ReactNode }) {
  const pos = useMotionValue(index); const reduce = useReduce(); const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; from: number; moved: boolean; trail: [number, number][] } | null>(null); const swallow = useRef(false);
  const latest = useRef({ index, count: items.length, onIndex }); latest.current = { index, count: items.length, onIndex };

  const settle = (to: number) => { if (reduce) { pos.set(to); return; } animate(pos, to, SPRING); };
  useEffect(() => { settle(index); }, [index]);
  // Mouse wheel and trackpad: one gesture, one card.
  useEffect(() => {
    const el = box.current!; let sum = 0, locked = false, quiet = 0;
    const wheel = (e: WheelEvent) => {
      e.preventDefault(); clearTimeout(quiet); quiet = window.setTimeout(() => { locked = false; sum = 0; }, 160);
      if (locked) return; sum += e.deltaY;
      if (Math.abs(sum) > 40) { locked = true; latest.current.onIndex(latest.current.index + Math.sign(sum)); }
    };
    el.addEventListener('wheel', wheel, { passive: false }); return () => { el.removeEventListener('wheel', wheel); clearTimeout(quiet); };
  }, []);

  const down = (e: PointerEvent) => { if (e.button !== 0) return; drag.current = { y: e.clientY, from: pos.get(), moved: false, trail: [[e.timeStamp, e.clientY]] }; };
  const move = (e: PointerEvent) => {
    const g = drag.current; if (!g) return; const dy = e.clientY - g.y;
    if (!g.moved) { if (Math.abs(dy) < 8) return; g.moved = true; pos.stop(); g.from = pos.get(); g.y = e.clientY; box.current!.setPointerCapture(e.pointerId); return; }
    g.trail = [...g.trail.filter(p => e.timeStamp - p[0] < 90), [e.timeStamp, e.clientY]];
    const { count, index: at } = latest.current; let p = g.from - dy / box.current!.clientHeight;
    if (p < 0) p *= .25; else if (p > count - 1) p = count - 1 + (p - count + 1) * .25; // rubber band at both ends
    pos.set(Math.max(at - 1.15, Math.min(at + 1.15, p)));
  };
  const up = (e: PointerEvent) => {
    const g = drag.current; drag.current = null; if (!g?.moved) return;
    swallow.current = true; setTimeout(() => swallow.current = false, 60);
    const [t0, y0] = g.trail[0]; const v = e.timeStamp > t0 ? (e.clientY - y0) / (e.timeStamp - t0) : 0; // px per ms
    const moved = pos.get() - latest.current.index; const { index: at, count } = latest.current;
    let to = at; if (v < -.35 || (moved > .18 && v <= .35)) to = at + 1; else if (v > .35 || (moved < -.18 && v >= -.35)) to = at - 1;
    to = Math.max(0, Math.min(count - 1, to));
    if (to === at) settle(at); else latest.current.onIndex(to);
  };

  return <div className="pager" ref={box} tabIndex={0} aria-label="Lesson feed, swipe or use arrow keys" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    onClickCapture={e => { if (swallow.current) { e.preventDefault(); e.stopPropagation(); } }}>
    {items.map((it, i) => Math.abs(i - index) > 4 ? null : <Slide key={it.key} i={i} pos={pos} active={i === index}>{render(it, i)}</Slide>)}
  </div>;
}
