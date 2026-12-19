import { MPath } from '../motion/motion';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mark } from '../brand/Logo';
import { Asset, Icon } from '../components/Icon';
import { CountOnView, EmptyState, Tooltip } from '../components/ui';
import { Bo } from '../brand/Bo';
import { useStore } from '../features/store';
import { useInViewOnce, useReduce } from '../motion/hooks';
import { dayKey } from '../lib/util';

const ACH = [
  { id: 'first-node', name: 'First step', how: 'Finish a node', ic: 'node-lesson' }, { id: 'perfect', name: 'Perfect run', how: 'Get 3 stars', ic: 'xp-star' },
  { id: 'streak-3', name: 'Three in a row', how: '3-day streak', ic: 'streak-flame' }, { id: 'streak-7', name: 'A full week', how: '7-day streak', ic: 'streak-flame' },
  { id: 'shopper', name: 'Treat yourself', how: 'Buy a shop item', ic: 'gem' }, { id: 'unit', name: 'Unit done', how: 'Finish a unit', ic: 'node-boss' },
];
function Stat({ icon, n, label }: { icon: string; n: number; label: string }) { return <div className="card stat"><span className="badge-circle"><Asset name={icon} size={24} /></span><div className="val"><CountOnView to={n} /></div><div className="caption">{label}</div></div>; }

function AccuracyChart({ pts }: { pts: number[] }) {
  const [hover, setHover] = useState<number | null>(null); const [r, seen] = useInViewOnce<SVGSVGElement>(); const reduce = useReduce();
  if (pts.length < 2) return <p className="muted">Finish two nodes to see your accuracy trend.</p>;
  const W = 600, H = 160, x = (i: number) => 20 + (i * (W - 40)) / (pts.length - 1), y = (v: number) => H - 20 - (v / 100) * (H - 40);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p)}`).join(' ');
  return <div style={{ position: 'relative' }}><svg ref={r} viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Accuracy over your last ${pts.length} nodes. Latest ${pts[pts.length - 1]} percent.`} onMouseLeave={() => setHover(null)}>
    <path d={`${d} L${x(pts.length - 1)} ${H - 20} L${x(0)} ${H - 20}Z`} fill="var(--bm-primary-50)" /><MPath d={d} fill="none" stroke="var(--bm-primary-500)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={seen ? { pathLength: 1 } : {}} transition={{ duration: .8 }} />
    {pts.map((p, i) => <motion.circle key={i} cx={x(i)} cy={y(p)} r={hover === i ? 8 : 6} fill="var(--bm-primary-500)" stroke="var(--bm-surface)" strokeWidth={2} initial={reduce ? false : { scale: 0 }} animate={seen ? { scale: 1 } : {}} transition={{ delay: i * .04 }} style={{ transformOrigin: `${x(i)}px ${y(p)}px` }} onMouseEnter={() => setHover(i)} />)}</svg>
    {hover !== null && <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(pts[hover]) / H) * 100 - 18}%`, transform: 'translateX(-50%)' }}>{pts[hover]}% accuracy</div>}</div>;
}

export default function Profile() {
  const s = useStore(); const flat = s.path.flatMap(u => u.nodes); const doneN = flat.filter(n => n.id in s.stars).length;
  const unlocked = new Set([...s.achievements, ...(s.owned.length ? ['shopper'] : []), ...(s.path.some(u => u.nodes.every(n => n.id in s.stars)) ? ['unit'] : [])]);
  const name = s.user?.name || 'Guest'; const today = dayKey();
  const cells = Array.from({ length: 84 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (83 - i)); const k = dayKey(d); return { k, n: s.days[k] ?? 0 }; });
  return <div className="stack" style={{ gap: 32 }}>
    <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}><div className={'avatar' + (s.equipped === 'frame' ? ' ring' : '')} style={{ width: 72, height: 72 }} aria-label="Avatar"><Mark size={44} variant="reversed" /></div>
      <div style={{ flex: 1 }}><h1 className="h1">{name}</h1><p className="muted body-s">Joined {new Date(s.user?.joined ?? Date.now()).toLocaleDateString()} {s.superOn && <span className="chip chip-reward" style={{ marginLeft: 8 }}><Icon name="crown" size={14} /> Super</span>}</p></div>
      <Link to="/settings" className="btn btn-secondary"><Icon name="settings" size={18} /> Settings</Link></div>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}><Stat icon="xp-star" n={s.xp} label="Total XP" /><Stat icon="streak-flame" n={s.streak.count} label="Day streak" /><Stat icon="node-boss" n={s.streak.best} label="Best streak" /><Stat icon="node-lesson" n={doneN} label="Nodes done" /></div>
    <section className="card"><h2 className="h3" style={{ marginBottom: 12 }}>Accuracy</h2><AccuracyChart pts={s.accuracy} /></section>
    <section className="card"><h2 className="h3" style={{ marginBottom: 16 }}>Concept mastery</h2>{s.path.length ? <div className="stack" style={{ gap: 14 }}>{s.path.map(u => { const p = u.nodes.filter(n => n.id in s.stars).length / u.nodes.length; return <MasteryBar key={u.id} label={u.title} v={p} />; })}</div> : <p className="muted">Pick a topic to track mastery.</p>}</section>
    <section className="card"><h2 className="h3" style={{ marginBottom: 16 }}>Streak calendar</h2><div style={{ overflow: 'auto' }}><div className="cal" role="img" aria-label={`Activity over the last 12 weeks. ${cells.filter(c => c.n).length} active days.`}>{cells.map(c => <Tooltip key={c.k} text={`${c.k}: ${c.n} node${c.n === 1 ? '' : 's'}`}><i className={(c.n ? `l${Math.min(3, c.n)}` : '') + (c.k === today ? ' today' : '')} /></Tooltip>)}</div></div></section>
    <section><h2 className="h3" style={{ marginBottom: 16 }}>Achievements</h2><div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 16 }}>
      {ACH.map((a, i) => <motion.div key={a.id} className={'badge-tile' + (unlocked.has(a.id) ? '' : ' locked')} initial={unlocked.has(a.id) ? { rotateY: 90 } : false} animate={{ rotateY: 0 }} transition={{ duration: .5, delay: i * .08 }}><Asset name={unlocked.has(a.id) ? a.ic : 'node-locked'} size={48} /><b className="h4" style={{ display: 'block', marginTop: 8 }}>{a.name}</b><span className="body-s muted">{unlocked.has(a.id) ? 'Unlocked' : a.how}</span></motion.div>)}</div></section></div>;
}
function MasteryBar({ label, v }: { label: string; v: number }) { const [r, seen] = useInViewOnce<HTMLDivElement>(); return <div ref={r}><div className="row" style={{ justifyContent: 'space-between' }}><span className="body-s">{label}</span><span className="body-s num muted">{Math.round(v * 100)}%</span></div><div className="chartbar" role="progressbar" aria-label={label} aria-valuenow={Math.round(v * 100)}><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: seen ? Math.max(v, .02) : 0 }} transition={{ duration: .8 }} /></div></div>; }
export { EmptyState, Bo };
