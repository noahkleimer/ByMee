import { MPath } from '../motion/motion';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bo } from '../brand/Bo';
import { Asset, Icon } from '../components/Icon';
import { Button, EmptyState, Ring, Skeleton, StarField } from '../components/ui';
import { useStore } from '../features/store';
import type { PathNode, Unit } from '../features/generator';
import { useReduce, useAmbientPause } from '../motion/hooks';
import { spring } from '../motion/motion';
import { unitThemes, patterns, cx } from '../lib/util';
import { activeEvent } from '../features/events';
import { useNow } from '../motion/hooks';
import { fmtMs } from '../lib/util';

type Status = 'locked' | 'available' | 'current' | 'done';
const ROW = 150, OFFS = [0, 55, 85, 55, 0, -55, -85, -55];
const icon: Record<string, string> = { lesson: 'node-lesson', bug: 'node-bug', project: 'node-project', boss: 'node-boss' };

function UnitHead({ unit, idx, done }: { unit: Unit; idx: number; done: number }) {
  const [compact, setCompact] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = () => { const r = ref.current?.getBoundingClientRect(); if (r) setCompact(r.top <= 66); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const [a, b] = unitThemes[unit.theme % 6]; const pat = patterns[Math.floor(idx / 6) % 3];
  return <motion.div ref={ref} className="unit-head" animate={{ height: compact ? 56 : 96 }} transition={spring.settle} style={{ ['--u1' as any]: a, padding: compact ? '0 24px' : '16px 20px' }}>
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
      style={{ ['--n1' as any]: a, ['--n2' as any]: b }} onClick={onGo} whileHover={locked ? undefined : { scale: 1.06 }} whileTap={locked ? undefined : { scale: .94 }}
      animate={launching ? { scale: 1.4 } : { scale: 1 }} transition={spring.snappy}>
      <Hex fill={locked ? 'var(--bm-ink-200)' : a} shade={locked ? 'var(--bm-ink-300)' : b} current={status === 'current'} />
      <span style={{ position: 'relative', display: 'grid', placeItems: 'center' }}><Asset name={locked ? 'node-locked' : icon[node.type]} size={38} /></span>
      {status === 'current' && <span className="glowring" aria-hidden />}
    </motion.button>
    {status === 'current' && <span className="startpill" style={{ ['--n1' as any]: a }}>Start</span>}
    <span className="node-title">{node.title}</span>
    
  </div>;
}

function UnitPath({ unit, ui, startIdx, statusOf, stars, onGo, launching }: { unit: Unit; ui: number; startIdx: number; statusOf: (i: number) => Status; stars: Record<string, number>; onGo: (n: PathNode, s: Status) => void; launching: string | null }) {
  const mobile = typeof matchMedia !== 'undefined' && matchMedia('(max-width:767px)').matches; const reduce = useReduce();
  const pts = unit.nodes.map((_, i) => ({ x: 200 + OFFS[i % OFFS.length], y: i * ROW + 76 }));
  const ref = useRef<SVGSVGElement>(null);
  const seg = (i: number) => { const p = pts[i], q = pts[i + 1], m = (p.y + q.y) / 2; return `M${p.x} ${p.y} C${p.x} ${m}, ${q.x} ${m}, ${q.x} ${q.y}`; };
  return <div className="nodes" style={{ height: unit.nodes.length * ROW + 72, padding: 0 }}>
    <div style={{ position: 'relative', width: 400, maxWidth: '100%', height: '100%', margin: '0 auto' }}>
      <svg ref={ref} width="400" height={unit.nodes.length * ROW} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {unit.nodes.slice(0, -1).map((_, i) => { const st = statusOf(startIdx + i), nx = statusOf(startIdx + i + 1); const filled = st === 'done' && nx !== 'locked' && (nx === 'done' || nx === 'current'); const flow = st === 'current' || (st === 'done' && nx === 'current');
          return <MPath key={i} d={seg(i)} fill="none" strokeWidth={6} strokeLinecap="round" stroke={filled ? 'var(--bm-accent-400)' : 'var(--bm-ink-200)'} strokeDasharray={filled ? undefined : '10 14'} style={flow && !filled && !reduce ? { animation: 'bm-dash-flow 1.2s linear infinite' } : undefined}
            pathLength={filled ? 1 : undefined} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: (ui * 5 + i) * .08, duration: .5 }} />; })}
      </svg>
      <img className="unitchest" src="/assets/icons/chest.svg" alt="" style={{ position: 'absolute', left: 200 - 32, top: unit.nodes.length * ROW - 8 }} width={64} height={64} />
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
  const curUi = s.path.findIndex(u => u.nodes.some(n => n.id === cur?.id)); const curU = curUi >= 0 ? s.path[curUi] : null; const curDone = curU ? curU.nodes.filter(n => n.id in s.stars).length : 0;
  const hi = s.user?.guest ? 'Welcome back.' : `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}${s.user?.name ? `, ${s.user.name.split(' ')[0]}` : ''}.`;
  const dots = useAmbientPause<HTMLDivElement>(); const { scrollY } = useScroll(); const dy = useTransform(scrollY, [0, 3000], [0, reduce ? 0 : 1200 * .4]);
  if (!s.path.length) return <EmptyState art={<Bo state="idle" size={96} />} title="No path yet" body="Pick a topic and we will build your first path." cta="Choose a topic" to="/onboarding" />;
  const next = energy < 5 && !s.superOn ? 20 * 60 * 1000 - ((now - s.energy.ts) % (20 * 60 * 1000)) : 0;
  return <div>
    <motion.div animate={{ opacity: launching ? .25 : 1, filter: launching ? 'blur(4px)' : 'blur(0px)' }} transition={{ duration: .3 }}>
      <h1 className="h1 greet" style={{ marginBottom: 20 }}>{hi}</h1>
      {cur && curU && <UnitBanner node={cur} unitIdx={curUi} unit={curU} done={curDone} onGo={() => go(cur, 'current')} />}
      {!cur && <div className="card" style={{ marginBottom: 20 }}><h2 className="h3">Path complete.</h2><p className="muted">You finished every node on this path.</p></div>}
      {ev && <Link to="/events" className="card card-hover row evbig" style={{ textDecoration: 'none', marginBottom: 20, color: '#fff', background: ev.colors[0], borderColor: ev.colors[0] }}>
        <motion.span animate={reduce ? {} : { y: [0, -6, 0] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ display: 'inline-flex' }}><Icon name="gift" size={36} /></motion.span>
        <div style={{ flex: 1 }}><h2 className="h3" style={{ color: '#fff' }}>{ev.name}</h2><p className="body-s" style={{ opacity: .9 }}>{ev.rewards}</p></div><span className="btn btn-accent">See today's gift</span></Link>}
      {!s.superOn && energy < 5 && <p className="body-s muted" style={{ marginBottom: 12 }}>Next energy in <b className="num">{fmtMs(next)}</b>.</p>}
    </motion.div>
    <div className="pathwrap" ref={dots}>
      <motion.div className="dotgrid" style={{ y: dy }} aria-hidden /><StarField />
      {ev && <Link to="/events" className="sidetile" aria-label={`${ev.name} event`}><Icon name="gift" size={30} /><span>Event</span><i className="reddot" /></Link>}
      <div className="pathbo" aria-hidden><Bo state="idle" size={96} /></div>
      <motion.div animate={{ opacity: launching ? .25 : 1, filter: launching ? 'blur(4px)' : 'blur(0px)' }} transition={{ duration: .3 }}>
        {(() => { let idx = 0; return s.path.map((u, ui) => { const start = idx; idx += u.nodes.length; const done = u.nodes.filter(n => n.id in s.stars).length;
          return <section key={u.id} className="unit" aria-label={u.title}><UnitHead unit={u} idx={ui} done={done} /><UnitPath unit={u} ui={ui} startIdx={start} statusOf={statusOf} stars={s.stars} onGo={go} launching={launching} /></section>; }); })()}
      </motion.div></div>
  </div>;
}
export { Skeleton };

const HEX = '50,4 92,27 92,73 50,96 8,73 8,27';
/** Hexagon node body with a solid 3D underside (drawn, not an icon from another app). */
function Hex({ fill, shade, current }: { fill: string; shade: string; current: boolean }) {
  return <svg viewBox="0 0 100 104" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
    <polygon points={HEX} transform="translate(0 7)" fill={shade} stroke={shade} strokeWidth={10} strokeLinejoin="round" />
    <polygon points={HEX} fill={fill} stroke={fill} strokeWidth={10} strokeLinejoin="round" />
    {current && <polygon points={HEX} transform="translate(50 52) scale(1.16) translate(-50 -52)" fill="none" stroke={fill} strokeOpacity={.4} strokeWidth={6} strokeLinejoin="round" />}
  </svg>;
}
/** Big "today" banner in the unit colour; tapping it starts the current node. Shows unit progress as a ring. */
function UnitBanner({ node, unit, unitIdx, done, onGo }: { node: PathNode; unit: Unit; unitIdx: number; done: number; onGo: () => void }) {
  const [a, b] = unitThemes[unit.theme % 6]; const v = unit.nodes.length ? done / unit.nodes.length : 0;
  return <button className="mbanner" style={{ background: a, boxShadow: `inset 0 -6px 0 ${b}` }} onClick={onGo} aria-label={`Start ${node.title}`}>
    <div style={{ flex: 1, minWidth: 0 }}><p className="caption" style={{ color: 'rgba(255,255,255,.9)' }}>Unit {unitIdx + 1} · {unit.title}</p><h2 className="h2" style={{ color: '#fff', margin: '4px 0 0' }}>{node.title}</h2></div>
    <Ring value={v} size={64} label="Unit progress" /></button>;
}
