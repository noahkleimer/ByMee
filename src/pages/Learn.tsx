import { MPath } from '../motion/motion';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bo } from '../brand/Bo';
import { Asset, Icon } from '../components/Icon';
import { Button, EmptyState, Skeleton } from '../components/ui';
import { useStore } from '../features/store';
import type { PathNode, Unit } from '../features/generator';
import { useReduce, useAmbientPause } from '../motion/hooks';
import { spring } from '../motion/motion';
import { unitThemes, patterns, cx } from '../lib/util';
import { activeEvent } from '../features/events';
import { useNow } from '../motion/hooks';
import { fmtMs } from '../lib/util';

type Status = 'locked' | 'available' | 'current' | 'done';
const ROW = 140, OFFS = [0, 70, 110, 70, 0, -70, -110, -70];
const icon: Record<string, string> = { lesson: 'node-lesson', bug: 'node-bug', project: 'node-project', boss: 'node-boss' };

function UnitHead({ unit, idx, done }: { unit: Unit; idx: number; done: number }) {
  const [compact, setCompact] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = () => { const r = ref.current?.getBoundingClientRect(); if (r) setCompact(r.top <= 66); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const [a, b] = unitThemes[unit.theme % 6]; const pat = patterns[Math.floor(idx / 6) % 3];
  return <motion.div ref={ref} className="unit-head" animate={{ height: compact ? 56 : 120 }} transition={spring.settle} style={{ background: `linear-gradient(135deg, ${a}, ${b})`, padding: compact ? '0 24px' : '24px 28px' }}>
    <div className="pat" style={{ backgroundImage: `url(/assets/bg/unit-pattern-${pat}.svg)` }} aria-hidden />
    <div className="row" style={{ justifyContent: 'space-between' }}><h2 className="h2" style={{ color: '#fff', fontSize: compact ? 18 : undefined, lineHeight: compact ? '24px' : undefined }}>Unit {idx + 1}: {unit.title}</h2>
      {compact && <span className="body-s num">{done}/{unit.nodes.length}</span>}</div>
    {!compact && <p className="caption" style={{ color: 'rgba(255,255,255,.85)' }}>{unit.nodes.length} nodes · {done} done</p>}
  </motion.div>;
}

function NodeButton({ node, status, theme, stars, onGo, launching }: { node: PathNode; status: Status; theme: number; stars: number; onGo: () => void; launching: boolean }) {
  const [a, b] = unitThemes[theme % 6]; const locked = status === 'locked';
  const bg = locked ? undefined : status === 'available' ? undefined : undefined;
  return <div className="nodebox">
    {status === 'done' && <div className="stars" aria-hidden>{[0, 1, 2].slice(0, stars).map(i => <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * .15, ...spring.bouncy }} style={{ transform: `translateY(${i === 1 ? -6 : 0}px)` }}><Asset name="xp-star" size={14} /></motion.span>)}</div>}
    <motion.button className={cx('node', status)} aria-label={`${node.title}, ${node.type} node, ${status === 'done' ? `completed with ${stars} stars` : status === 'locked' ? 'locked' : status === 'current' ? 'current, start' : 'available'}`} aria-disabled={locked}
      style={{ background: locked ? undefined : `linear-gradient(135deg, ${a}, ${b})` }} onClick={onGo} whileHover={locked ? undefined : { scale: 1.06 }} whileTap={locked ? undefined : { scale: .94 }}
      animate={launching ? { scale: 1.4 } : { scale: 1 }} transition={spring.snappy}>
      <Asset name={locked ? 'node-locked' : icon[node.type]} size={32} />
      {status === 'current' && <span className="glowring" aria-hidden />}
    </motion.button>
    <span className="node-title">{node.title}</span>
    {status === 'current' && <span className="startpill">Start</span>}
  </div>;
}

function UnitPath({ unit, ui, startIdx, statusOf, stars, onGo, launching }: { unit: Unit; ui: number; startIdx: number; statusOf: (i: number) => Status; stars: Record<string, number>; onGo: (n: PathNode, s: Status) => void; launching: string | null }) {
  const mobile = typeof matchMedia !== 'undefined' && matchMedia('(max-width:767px)').matches; const reduce = useReduce();
  const pts = unit.nodes.map((_, i) => ({ x: 200 + (mobile ? 0 : OFFS[i % OFFS.length]), y: i * ROW + 60 }));
  const ref = useRef<SVGSVGElement>(null);
  const seg = (i: number) => { const p = pts[i], q = pts[i + 1], m = (p.y + q.y) / 2; return `M${p.x} ${p.y} C${p.x} ${m}, ${q.x} ${m}, ${q.x} ${q.y}`; };
  return <div className="nodes" style={{ height: unit.nodes.length * ROW + 8, padding: 0 }}>
    <div style={{ position: 'relative', width: 400, maxWidth: '100%', height: '100%', margin: '0 auto' }}>
      <svg ref={ref} width="400" height={unit.nodes.length * ROW} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {unit.nodes.slice(0, -1).map((_, i) => { const st = statusOf(startIdx + i), nx = statusOf(startIdx + i + 1); const filled = st === 'done' && nx !== 'locked' && (nx === 'done' || nx === 'current'); const flow = st === 'current' || (st === 'done' && nx === 'current');
          return <MPath key={i} d={seg(i)} fill="none" strokeWidth={6} strokeLinecap="round" stroke={filled ? 'var(--bm-accent-400)' : 'var(--bm-ink-200)'} strokeDasharray={filled ? undefined : '10 14'} style={flow && !filled && !reduce ? { animation: 'bm-dash-flow 1.2s linear infinite' } : undefined}
            pathLength={filled ? 1 : undefined} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: (ui * 5 + i) * .08, duration: .5 }} />; })}
      </svg>
      {unit.nodes.map((n, i) => <div key={n.id} style={{ position: 'absolute', left: pts[i].x, top: i * ROW, transform: 'translateX(-50%)', width: 120 }}>
        <NodeButton node={n} status={statusOf(startIdx + i)} theme={unit.theme} stars={stars[n.id] ?? 1} onGo={() => onGo(n, statusOf(startIdx + i))} launching={launching === n.id} /></div>)}
    </div></div>;
}

export default function Learn() {
  const s = useStore(); const nav = useNavigate(); const reduce = useReduce(); const [launching, setLaunching] = useState<string | null>(null); const now = useNow(1000);
  const flat = useMemo(() => s.path.flatMap(u => u.nodes), [s.path]);
  const firstOpen = flat.findIndex(n => !(n.id in s.stars));
  const statusOf = (i: number): Status => (flat[i].id in s.stars ? 'done' : i === firstOpen ? 'current' : 'locked');
  const energy = s.currentEnergy(); const ev = activeEvent();
  const go = (n: PathNode, st: Status) => {
    if (st === 'locked') { s.toast('info', 'Finish the node before this one to unlock it.'); return; }
    if (energy < 1) { s.toast('warning', 'Out of energy. It refills over time, or go Super for unlimited.'); return; }
    setLaunching(n.id); setTimeout(() => nav(`/lesson/${n.id}`), reduce ? 0 : 320);
  };
  const cur = flat[firstOpen]; const hour = new Date().getHours();
  const hi = s.user?.guest ? 'Welcome back.' : `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}${s.user?.name ? `, ${s.user.name.split(' ')[0]}` : ''}.`;
  const dots = useAmbientPause<HTMLDivElement>(); const { scrollY } = useScroll(); const dy = useTransform(scrollY, [0, 3000], [0, reduce ? 0 : 1200 * .4]);
  if (!s.path.length) return <EmptyState art={<Bo state="idle" size={96} />} title="No path yet" body="Pick a topic and we will build your first path." cta="Choose a topic" to="/onboarding" />;
  const next = energy < 5 && !s.superOn ? 20 * 60 * 1000 - ((now - s.energy.ts) % (20 * 60 * 1000)) : 0;
  return <div>
    <motion.div animate={{ opacity: launching ? .25 : 1, filter: launching ? 'blur(4px)' : 'blur(0px)' }} transition={{ duration: .3 }}>
      <h1 className="h1" style={{ marginBottom: 20 }}>{hi}</h1>
      {cur ? <div className="bm-conic-border" style={{ marginBottom: 20 }}><div className="inner herocard">
        <Asset name={icon[cur.type]} size={56} /><div style={{ flex: 1 }}><p className="caption">Today's session</p><h2 className="h3">{cur.title}</h2><p className="muted">About 5 minutes · {cur.type} node · {s.topic}</p></div>
        <Button lg magnetic onClick={() => go(cur, 'current')}>Start</Button></div></div>
        : <div className="card" style={{ marginBottom: 20 }}><h2 className="h3">Path complete. 🎉</h2><p className="muted">You finished every node on this path.</p><Button to="/onboarding" style={{ marginTop: 12 }}>Start a new topic</Button></div>}
      {ev && <Link to="/events" className="card card-hover row" style={{ textDecoration: 'none', marginBottom: 20, color: '#fff', background: `linear-gradient(135deg, ${ev.colors[0]}, ${ev.colors[1]})`, border: 0 }}>
        <motion.span animate={reduce ? {} : { y: [0, -6, 0] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ display: 'inline-flex' }}><Icon name="gift" size={36} /></motion.span>
        <div style={{ flex: 1 }}><h2 className="h3" style={{ color: '#fff' }}>{ev.name}</h2><p className="body-s" style={{ opacity: .9 }}>{ev.rewards}</p></div><span className="btn btn-accent">See today's gift</span></Link>}
      {!s.superOn && energy < 5 && <p className="body-s muted" style={{ marginBottom: 12 }}>Next energy in <b className="num">{fmtMs(next)}</b>.</p>}
    </motion.div>
    <div className="pathwrap" ref={dots}>
      <motion.div className="dotgrid" style={{ y: dy }} aria-hidden />
      <motion.div animate={{ opacity: launching ? .25 : 1, filter: launching ? 'blur(4px)' : 'blur(0px)' }} transition={{ duration: .3 }}>
        {(() => { let idx = 0; return s.path.map((u, ui) => { const start = idx; idx += u.nodes.length; const done = u.nodes.filter(n => n.id in s.stars).length;
          return <section key={u.id} className="unit" aria-label={u.title}><UnitHead unit={u} idx={ui} done={done} /><UnitPath unit={u} ui={ui} startIdx={start} statusOf={statusOf} stars={s.stars} onGo={go} launching={launching} /></section>; }); })()}
      </motion.div></div>
  </div>;
}
export { Skeleton };
