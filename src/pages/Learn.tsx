import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bo, teacherFor, TEACHERS } from '../brand/Bo';
import { Asset, Icon } from '../components/Icon';
import { EmptyState, Skeleton } from '../components/ui';
import { useStore } from '../features/store';
import { buildPath, type PathNode, type Unit } from '../features/generator';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { unitThemes, cx } from '../lib/util';

type Status = 'locked' | 'current' | 'done';
const ROW = 118;                       // vertical distance between stops
const WAVE = [0, -80, -115, -80, 0, 80, 115, 80]; // zig-zag offsets from the centre line
const icon: Record<string, string> = { lesson: 'node-lesson', bug: 'node-bug', project: 'node-project', boss: 'node-boss' };
const typeName: Record<string, string> = { lesson: 'Lesson', bug: 'Bug hunt', project: 'Project', boss: 'Boss round' };

/** Chapter card at the top of each unit: colour block, number, title, progress bar. */
function Chapter({ unit, idx, done, sticky }: { unit: Unit; idx: number; done: number; sticky?: boolean }) {
  const [a, b] = unitThemes[unit.theme % 6]; const v = unit.nodes.length ? done / unit.nodes.length : 0;
  return <div className={cx('chapter', sticky && 'sticky')} style={{ background: a, boxShadow: `0 6px 0 ${b}` }}>
    <span className="deco" aria-hidden />
    <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
      <div className="num">Unit {idx + 1} · {done}/{unit.nodes.length} done</div>
      <h2 className="h2">{unit.title}</h2>
      <div className="bar" role="progressbar" aria-label={`${unit.title} progress`} aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}>
        <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(v, .03) }} transition={spring.gentle} /></div>
    </div>
    <span className="teacher"><Bo kind={teacherFor(idx)} state="idle" size={56} animated={false} /><span><small>Teacher</small>{TEACHERS[teacherFor(idx)].name}</span></span>
  </div>;
}

function Stop({ node, status, theme, stars, onGo, launching }: { node: PathNode; status: Status; theme: number; stars: number; onGo: () => void; launching: boolean }) {
  const [a, b] = unitThemes[theme % 6]; const reduce = useReduce();
  const label = `${node.title}, ${typeName[node.type]}, ${status === 'done' ? `done with ${stars} stars` : status === 'locked' ? 'locked' : 'start now'}`;
  return <>
    {status === 'done' && <div className="stars" aria-hidden>{[0, 1, 2].map(i => <span key={i} style={{ opacity: i < stars ? 1 : .2 }}><Asset name="xp-star" size={16} /></span>)}</div>}
    <motion.button className={cx('orb', status)} aria-label={label} aria-disabled={status === 'locked'} onClick={onGo}
      style={{ ...(status === 'locked' ? {} : { ['--o1' as any]: a, ['--o2' as any]: b }), ...(node.type === 'boss' && status !== 'locked' ? { width: 92, height: 86 } : {}) }}
      animate={launching ? { scale: 1.35 } : status === 'current' && !reduce ? { y: [0, -5, 0] } : { scale: 1 }}
      transition={launching ? spring.snappy : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
      {status === 'current' && <span className="halo" aria-hidden />}
      {status === 'current' && <motion.span className="callout" aria-hidden initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring.bouncy}>Start</motion.span>}
      <img src={`/assets/icons/${status === 'locked' ? 'node-locked' : icon[node.type]}.svg`} alt="" />
    </motion.button>
    <span className="lbl">{node.title}</span>
  </>;
}

/** One unit's trail: stops placed on a wave, connected by a dotted line, Bo sitting beside the trail, chest at the end. */
function Trail({ unit, ui, start, statusOf, stars, onGo, launching }: { unit: Unit; ui: number; start: number; statusOf: (i: number) => Status; stars: Record<string, number>; onGo: (n: PathNode, s: Status) => void; launching: string | null }) {
  const W = 380, cx0 = W / 2, n = unit.nodes.length, H = (n + 1) * ROW + 90;
  const pts = unit.nodes.map((_, i) => ({ x: cx0 + WAVE[i % WAVE.length], y: 90 + i * ROW + 36 }));
  const chest = { x: cx0 + WAVE[n % WAVE.length], y: 90 + n * ROW + 36 };
  const all = [...pts, chest];
  const d = all.map((p, i) => i === 0 ? `M${p.x} ${p.y}` : `C${all[i - 1].x} ${(all[i - 1].y + p.y) / 2}, ${p.x} ${(all[i - 1].y + p.y) / 2}, ${p.x} ${p.y}`).join(' ');
  const curIdx = unit.nodes.findIndex((_, i) => statusOf(start + i) === 'current');
  const allDone = unit.nodes.every((_, i) => statusOf(start + i) === 'done');
  const boAt = curIdx >= 0 ? pts[curIdx] : null;
  return <div className="trail" style={{ height: H }}>
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin meet" style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <path d={d} fill="none" stroke="var(--bm-line)" strokeWidth={10} strokeLinecap="round" strokeDasharray="2 22" />
    </svg>
    {unit.nodes.map((node, i) => <div key={node.id} className="stop" style={{ left: `${(pts[i].x / W) * 100}%`, top: pts[i].y - 36 }}>
      <Stop node={node} status={statusOf(start + i)} theme={unit.theme} stars={stars[node.id] ?? 1} onGo={() => onGo(node, statusOf(start + i))} launching={launching === node.id} /></div>)}
    <div className="stop" style={{ left: `${(chest.x / W) * 100}%`, top: chest.y - 36 }}>
      <motion.div animate={allDone ? { rotate: [0, -6, 6, 0] } : {}} transition={{ duration: .6, repeat: allDone ? Infinity : 0, repeatDelay: 2 }} style={{ filter: allDone ? 'none' : 'grayscale(1)', opacity: allDone ? 1 : .55 }}>
        <Asset name="chest" size={72} alt={allDone ? 'Unit chest, ready' : 'Unit chest, locked'} /></motion.div>
    </div>
    {boAt && <motion.div className="trail-bo" aria-hidden initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={spring.bouncy}
      style={{ left: `${((boAt.x + (boAt.x > cx0 ? -150 : 70)) / W) * 100}%`, top: boAt.y - 50 }}><Bo kind={teacherFor(ui)} state="waving" size={84} /></motion.div>}
  </div>;
}

export default function Learn() {
  const s = useStore(); const nav = useNavigate(); const reduce = useReduce(); const [launching, setLaunching] = useState<string | null>(null);
  // Pick up units added to the lesson files after this path was first saved. Progress (stars) is kept by node id.
  useEffect(() => {
    if (!s.path.length || !s.topic) return; let alive = true;
    buildPath(s.topic, s.profile).then(fresh => { if (alive && fresh.length > s.path.length && s.path.every((u, i) => fresh[i]?.id === u.id)) s.setPath(s.topic, fresh, s.profile); }).catch(() => {});
    return () => { alive = false; };
  }, [s.topic, s.path.length]);
  const flat = useMemo(() => s.path.flatMap(u => u.nodes), [s.path]);
  const firstOpen = flat.findIndex(n => !(n.id in s.stars));
  const statusOf = (i: number): Status => (flat[i].id in s.stars ? 'done' : i === firstOpen ? 'current' : 'locked');
  const energy = s.superOn ? 99 : s.currentEnergy();
  const go = (n: PathNode, st: Status) => {
    if (st === 'locked') { s.toast('info', 'Finish the level before this one to unlock it.'); return; }
    if (energy < 1) { s.toast('warning', 'Out of energy. It refills over time, or go Super for unlimited.'); return; }
    setLaunching(n.id); setTimeout(() => nav(`/lesson/${n.id}`), reduce ? 0 : 300);
  };
  if (!s.path.length) return <EmptyState art={<Bo state="idle" size={96} />} title="No path yet" body="Pick a topic and we will build your first path." cta="Choose a topic" to="/onboarding" />;
  const cur = flat[firstOpen]; const curU = s.path.find(u => u.nodes.some(n => n.id === cur?.id));
  const hour = new Date().getHours(); const first = s.user?.name?.split(' ')[0];
  const hi = s.user?.guest || !first ? 'Ready for a level?' : `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${first}.`;
  let idx = 0;
  return <motion.div animate={{ opacity: launching ? .3 : 1 }} transition={{ duration: .25 }}>
    <h1 className="v3-hello">{hi}</h1>
    {cur && curU && <button className="card card-hover nextcard" style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }} onClick={() => go(cur, 'current')} aria-label={`Continue with ${cur.title}`}>
      <span className="ic" style={{ background: unitThemes[curU.theme % 6][0], boxShadow: `0 4px 0 ${unitThemes[curU.theme % 6][1]}` }}><img src={`/assets/icons/${icon[cur.type]}.svg`} alt="" /></span>
      <span style={{ flex: 1, minWidth: 0 }}><span className="caption">Up next · {typeName[cur.type]}</span><b className="h3" style={{ display: 'block', margin: '2px 0 0' }}>{cur.title}</b><span className="body-s muted">About 5 minutes · costs 1 energy</span></span>
      <span className="btn btn-primary" style={{ flex: 'none' }}>Go</span></button>}
    {!cur && <div className="card" style={{ padding: 24, marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center' }}><Bo state="celebrating" size={72} /><div><h2 className="h3" style={{ margin: 0 }}>You finished every level.</h2><p className="muted" style={{ margin: '4px 0 0' }}>Review your mistakes or replay a level.</p></div></div>}
    {s.path.map((u, ui) => { const start = idx; idx += u.nodes.length; const done = u.nodes.filter(n => n.id in s.stars).length;
      return <section key={u.id} aria-label={`Unit ${ui + 1}: ${u.title}`}>
        {ui > 0 && <div className="divider">{u.title}</div>}
        <Chapter unit={u} idx={ui} done={done} sticky />
        <Trail unit={u} ui={ui} start={start} statusOf={statusOf} stars={s.stars} onGo={go} launching={launching} />
      </section>; })}
  </motion.div>;
}
export { Skeleton };
