import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Burst } from '../components/Celebrate';
import { ChestArt, TIER_NAME } from '../components/ChestArt';
import { Bo, teacherFor, TEACHERS } from '../brand/Bo';
import { Asset, Icon } from '../components/Icon';
import { EmptyState, Skeleton } from '../components/ui';
import { useStore, unitTier } from '../features/store';
import { buildPath, type PathNode, type Unit } from '../features/generator';
import { useReduce } from '../motion/hooks';
import { TodayCard } from '../components/Momentum';
import { ReminderCard } from '../features/retention/Reminders';
import { CourseSwitch } from '../components/CourseSwitch';
import { spring } from '../motion/motion';
import { unitThemes, cx } from '../lib/util';

type Status = 'locked' | 'current' | 'done';
const ROW = 140;                       // vertical distance between stops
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

function Stop({ node, status, theme, stars, onGo, launching, fresh, unlocked }: { node: PathNode; status: Status; theme: number; stars: number; onGo: () => void; launching: boolean; fresh?: boolean; unlocked?: boolean }) {
  const [a, b] = unitThemes[theme % 6]; const reduce = useReduce(); const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (fresh) ref.current?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }, [fresh]);
  const label = `${node.title}, ${typeName[node.type]}, ${status === 'done' ? `done with ${stars} stars` : status === 'locked' ? 'locked' : 'start now'}`;
  return <>
    {status === 'done' && <div className="stars" aria-hidden>{[0, 1, 2].map(i => <motion.span key={i} style={{ opacity: i < stars ? 1 : .2, display: 'inline-flex' }} initial={fresh && !reduce ? { scale: 0, y: 30 } : false} animate={{ scale: 1, y: 0 }} transition={{ ...spring.bouncy, delay: .5 + i * .15 }}><Asset name="xp-star" size={16} /></motion.span>)}</div>}
    <motion.button ref={ref} className={cx('orb', status)} aria-label={label} aria-disabled={status === 'locked'} onClick={onGo}
      style={{ ...(status === 'locked' ? {} : { ['--o1' as any]: a, ['--o2' as any]: b }), ...(node.type === 'boss' && status !== 'locked' ? { width: 92, height: 86 } : {}) }}
      animate={launching ? { scale: 1.35 } : fresh && !reduce ? { scale: [1, 1.3, .9, 1.05, 1] } : status === 'current' && !reduce ? { y: [0, -5, 0] } : { scale: 1 }}
      transition={launching ? spring.snappy : fresh ? { duration: .7, delay: .2 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
      {status === 'current' && <span className="halo" aria-hidden />}
      {status === 'current' && <motion.span className="callout" aria-hidden initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring.bouncy}>Start</motion.span>}
      <motion.img src={`/assets/icons/${status === 'locked' ? 'node-locked' : icon[node.type]}.svg`} alt="" initial={unlocked && !reduce ? { scale: 0, rotate: -90 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring.bouncy, delay: 1.1 }} />
      {unlocked && !reduce && <motion.span className="unlock-lock" aria-hidden initial={{ opacity: 1 }} animate={{ rotate: [0, -14, 14, -14, 14, 0], y: [0, 0, 0, 0, 0, -60], scale: [1, 1, 1, 1, 1.2, .2], opacity: [1, 1, 1, 1, 1, 0] }} transition={{ duration: 1.1, delay: .3, times: [0, .15, .3, .45, .6, 1] }}><img src="/assets/icons/node-locked.svg" alt="" style={{ filter: 'none' }} /></motion.span>}
      {fresh && <Burst count={16} radius={80} size={9} delay={.3} />}
      {unlocked && <Burst count={12} radius={70} size={8} delay={1.1} colors={['#FFFFFF', '#FFC93C', '#7B6CFF']} />}
    </motion.button>
    <span className={cx('lbl', status === 'done' && 'done')}>{node.title}</span>
  </>;
}

/** One unit's trail: stops placed on a wave, connected by a dotted line, Bo sitting beside the trail, chest at the end. */
function UnitChest({ unit, ready }: { unit: Unit; ready: boolean }) {
  const s = useStore(); const reduce = useReduce(); const opened = s.unitChests.includes(unit.id);
  const tier = unitTier(s.path.findIndex(u => u.id === unit.id), s.path.length);
  const label = `${TIER_NAME[tier]}, ${opened ? 'opened' : ready ? 'open it' : 'locked until the unit is done'}`;
  return <motion.button className="orb chestorb" aria-label={label} aria-disabled={!ready || opened} onClick={() => { if (ready && !opened) s.openUnitChest(unit.id, unit.title); else if (!ready) s.toast('info', 'Finish every level in this unit to open the chest.'); }}
    animate={ready && !opened && !reduce ? { y: [0, -10, 0], rotate: [0, -6, 6, -4, 0] } : {}} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: .6 }}
    style={{ filter: ready ? (opened ? 'saturate(.5) opacity(.7)' : 'drop-shadow(0 0 18px rgba(255,201,60,.8))') : 'grayscale(1) opacity(.5)', cursor: ready && !opened ? 'pointer' : 'default' }}>
    {ready && !opened && <span className="callout" style={{ ['--o1' as any]: '#FF9F1C' }}>Open!</span>}
    <ChestArt tier={tier} open={opened} size={108} shine={ready && !opened} />
  </motion.button>;
}

function Trail({ unit, ui, start, statusOf, stars, onGo, launching, justDone }: { unit: Unit; ui: number; start: number; statusOf: (i: number) => Status; stars: Record<string, number>; onGo: (n: PathNode, s: Status) => void; launching: string | null; justDone?: string }) {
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
      <Stop node={node} status={statusOf(start + i)} theme={unit.theme} stars={stars[node.id] ?? 1} onGo={() => onGo(node, statusOf(start + i))} launching={launching === node.id} fresh={justDone === node.id} unlocked={!!justDone && i > 0 && unit.nodes[i - 1].id === justDone && statusOf(start + i) === 'current'} /></div>)}
    <div className="stop" style={{ left: `${(chest.x / W) * 100}%`, top: chest.y - 36 }}>
      <UnitChest unit={unit} ready={allDone} />
    </div>
    {boAt && <motion.div className="trail-bo" aria-hidden initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={spring.bouncy}
      style={{ left: `${((boAt.x + (boAt.x > cx0 ? -150 : 70)) / W) * 100}%`, top: boAt.y - 50 }}><Bo kind={teacherFor(ui)} state="waving" size={84} /></motion.div>}
  </div>;
}

export default function Learn() {
  const s = useStore(); const nav = useNavigate(); const reduce = useReduce(); const [launching, setLaunching] = useState<string | null>(null);
  const justDone = (useLocation().state as any)?.justDone as string | undefined;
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
    <div className="learnhead"><h1 className="v3-hello">{hi}</h1><CourseSwitch /></div>
    <ReminderCard />
    <TodayCard />
    {cur && curU && <button className="card card-hover nextcard" style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }} onClick={() => go(cur, 'current')} aria-label={`Continue with ${cur.title}`}>
      <span className="ic" style={{ background: unitThemes[curU.theme % 6][0], boxShadow: `0 4px 0 ${unitThemes[curU.theme % 6][1]}` }}><img src={`/assets/icons/${icon[cur.type]}.svg`} alt="" /></span>
      <span style={{ flex: 1, minWidth: 0 }}><span className="caption">Up next · {typeName[cur.type]}</span><b className="h3" style={{ display: 'block', margin: '2px 0 0' }}>{cur.title}</b><span className="body-s muted">About 5 minutes · free</span></span>
      <span className="btn btn-primary" style={{ flex: 'none' }}>Go</span></button>}
    {!cur && <div className="card" style={{ padding: 24, marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center' }}><Bo state="celebrating" size={72} /><div><h2 className="h3" style={{ margin: 0 }}>You finished every level.</h2><p className="muted" style={{ margin: '4px 0 0' }}>Review your mistakes or replay a level.</p></div></div>}
    {s.path.map((u, ui) => { const start = idx; idx += u.nodes.length; const done = u.nodes.filter(n => n.id in s.stars).length;
      return <section key={u.id} aria-label={`Unit ${ui + 1}: ${u.title}`}>
        {ui > 0 && <div className="divider">{u.title}</div>}
        <Chapter unit={u} idx={ui} done={done} sticky />
        <Trail unit={u} ui={ui} start={start} statusOf={statusOf} stars={s.stars} onGo={go} launching={launching} justDone={justDone} />
      </section>; })}
  </motion.div>;
}
export { Skeleton };
