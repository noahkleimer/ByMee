import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Lockup, Mark } from '../brand/Logo';
import { Bo, type BoState } from '../brand/Bo';
import { Icon, Asset } from './Icon';
import { Pill, Button, Progress } from './ui';
import { useStore, ENERGY_MAX, ENERGY_REFILL_MS } from '../features/store';
import { useNow, useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { dayKey, fmtMs } from '../lib/util';
import { questList } from '../features/quests';

const links = [
  { to: '/learn', label: 'Learn', icon: 'home' }, { to: '/quests', label: 'Quests', icon: 'target' },
  { to: '/profile', label: 'Profile', icon: 'user' }, { to: '/shop', label: 'Shop', icon: 'bag' },
];

export function Counters() {
  const s = useStore(); const now = useNow(1000);
  const energy = s.superOn ? ENERGY_MAX : s.currentEnergy();
  const next = !s.superOn && energy < ENERGY_MAX ? ENERGY_REFILL_MS - ((now - s.energy.ts) % ENERGY_REFILL_MS) : 0;
  const atRisk = s.streak.count > 0 && s.streak.last !== dayKey() && new Date().getHours() >= 20;
  return <div className="row counters" style={{ gap: 8, marginLeft: 'auto' }}>
    <Pill icon={<Asset name="streak-flame" size={24} />} value={s.streak.count} label="Day streak" warn={atRisk} tip={atRisk ? 'Streak at risk. Finish a node today.' : 'Day streak'} />
    <Pill icon={<Asset name="energy" size={24} />} value={s.superOn ? '∞' : energy} label="Energy" tip={energy === 0 ? `Energy refills in ${fmtMs(next)}` : s.superOn ? 'Unlimited energy' : `${energy} of ${ENERGY_MAX} energy`} />
    <Pill icon={<Asset name="gem" size={24} />} value={s.gems} label="Gems" tip="Gems" />
    <span className="hide-sm"><Pill icon={<Asset name="xp-star" size={24} />} value={s.xp} label="XP" tip="Total XP" /></span>
  </div>;
}

export function Rail() {
  const s = useStore(); const qs = questList(s); const now = useNow(1000);
  const energy = s.superOn ? ENERGY_MAX : s.currentEnergy();
  return <aside className="v3-rail" aria-label="Your stats">
    <div className="statrow"><Counters /></div>
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}><h3 className="h4" style={{ margin: 0 }}>Daily quests</h3><NavLink to="/quests" className="caption" style={{ color: 'var(--bm-primary-500)', textDecoration: 'none' }}>View all</NavLink></div>
      <div style={{ marginTop: 16 }}>{qs.map(q => { const v = Math.min(1, q.progress / q.target); return <div key={q.id} className="qrow">
        <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ color: 'var(--bm-ink-900)', fontSize: 15 }}>{q.label}</b><span className="num muted" style={{ fontSize: 13, fontWeight: 800 }}>{Math.min(q.progress, q.target)}/{q.target}</span></div>
        <div className="qbar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(v, .02) }} transition={spring.gentle} /></div></div>; })}</div>
    </div>
    <div className="card"><h3 className="h4" style={{ margin: 0 }}>Energy</h3>
      <div className="row" style={{ gap: 6, marginTop: 12 }}>{Array.from({ length: ENERGY_MAX }, (_, i) => <Asset key={i} name="energy" size={30} alt="" />).map((el, i) => <span key={i} style={{ opacity: i < energy ? 1 : .25 }}>{el}</span>)}</div>
      <p className="body-s muted" style={{ marginTop: 10 }}>{s.superOn ? 'Unlimited with Super.' : energy >= ENERGY_MAX ? 'Full. Each lesson costs 1.' : `Next in ${fmtMs(ENERGY_REFILL_MS - ((now - s.energy.ts) % ENERGY_REFILL_MS))}`}</p></div>
    {!s.superOn && <NavLink to="/super" className="card supercard" style={{ textDecoration: 'none' }}>
      <div className="row" style={{ alignItems: 'center' }}><div style={{ flex: 1 }}><span className="caption" style={{ color: 'var(--bm-accent-400)' }}>Super</span><h3 className="h3" style={{ margin: '4px 0 6px' }}>Learn without limits</h3><p className="body-s" style={{ color: 'rgba(255,255,255,.85)', margin: 0 }}>Unlimited energy. 7 days free.</p></div><Bo state="proud" size={72} /></div></NavLink>}
  </aside>;
}
export function SideNav() {
  const nav = useNavigate();
  return <nav className="sidenav" aria-label="Main">
    <a href="/learn" className="v3-brand" onClick={e => { e.preventDefault(); nav('/learn'); }} aria-label="ByMe, back to Learn"><Mark size={36} /><b>ByMe</b></a>
    {links.map(l => <NavLink key={l.to} to={l.to} className={({ isActive }) => 'navlink' + (isActive ? ' active' : '')}><Icon name={l.icon} /><span>{l.label}</span></NavLink>)}
    <div style={{ flex: 1 }} />
    <NavLink to="/settings" className={({ isActive }) => 'navlink' + (isActive ? ' active' : '')}><Icon name="settings" /><span>Settings</span></NavLink>
  </nav>;
}

function TabBar() {
  const [hidden, setHidden] = useState(false); const last = useRef(0);
  useEffect(() => { const f = () => { const y = scrollY; if (y > 80 && y > last.current + 4) setHidden(true); else if (y < last.current - 4) setHidden(false); last.current = y; }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <motion.nav className="tabbar" aria-label="Main" animate={{ y: hidden ? '100%' : 0 }} transition={{ duration: hidden ? .24 : .2 }}>
    {links.map(l => <NavLink key={l.to} to={l.to} className={({ isActive }) => 'tab' + (isActive ? ' active' : '')}>
      {({ isActive }) => <><motion.span animate={{ scale: isActive ? 1.1 : 1 }} transition={spring.snappy} style={{ display: 'inline-flex' }}><Icon name={l.icon} /></motion.span><span>{l.label}</span></>}</NavLink>)}
  </motion.nav>;
}

const titles: Record<string, string> = { '/learn': 'Learn', '/quests': 'Quests', '/profile': 'Profile', '/shop': 'Shop', '/settings': 'Settings', '/super': 'Super', '/review': 'Review', '/events': 'Events' };
const order = ['/learn', '/quests', '/profile', '/shop'];

/** BoDock: Bo sits bottom-right, click for a random tip (D4). Bo never gives answers. */
export function BoDock() {
  const { bo, speech } = useStore(); const [tip, setTip] = useState<string | null>(null); const [st, setSt] = useState<BoState>('idle');
  const tips = ['Small steps count. One node today is a win.', 'Stuck? Read the message, then try one change.', 'Predict first, run second. You learn more.', 'Short breaks help code stick.', 'Mistakes are how this works.'];
  if (!bo) return null;
  return <div className="boDock">
    <AnimatePresence>{tip && speech && <motion.div className="speech" role="status" initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9, transition: { duration: .18 } }} style={{ transformOrigin: 'bottom right' }} transition={spring.bouncy}>{tip}</motion.div>}</AnimatePresence>
    <button aria-label="Bo, tap for a tip" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => { setTip(tips[Math.floor(Math.random() * tips.length)]); setSt('happy'); setTimeout(() => { setTip(null); setSt('idle'); }, 4500); }}><Bo state={st} size={96} /></button>
  </div>;
}

/** Phone header (like the mobile reference): avatar, name, level with XP bar, streak and gems. Hidden on tablets and up. */
export function MobileHeader() {
  const s = useStore(); const level = Math.floor(s.xp / 100) + 1; const pct = (s.xp % 100) / 100;
  return <header className="mhead">
    <div className="avatar" aria-hidden>{(s.user?.name || 'B').charAt(0).toUpperCase()}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="row" style={{ gap: 8 }}><b className="h4" style={{ color: 'var(--bm-ink-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.user?.name || 'Guest'}</b><span className="lvl">Lv {level}</span></div>
      <div className="xpbar" role="progressbar" aria-label="Level progress" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${Math.max(pct, .02)})` }} /></div>
    </div>
    <span className="mstat" aria-label={`${s.streak.count} day streak`}><Asset name="streak-flame" size={22} />{s.streak.count}</span>
    <span className="mstat" aria-label={`${s.gems} gems`}><Asset name="gem" size={22} />{s.gems}</span>
  </header>;
}

export function Shell() {
  const loc = useLocation(); const reduce = useReduce(); const prev = useRef(loc.pathname); const dir = order.indexOf(loc.pathname) - order.indexOf(prev.current);
  useEffect(() => { prev.current = loc.pathname; }, [loc.pathname]);
    return <div className="shell">
    <SideNav />
    <div className="main">
      <MobileHeader />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={loc.pathname} className="page" id="main" initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir ? Math.sign(dir) * 24 : 0, y: dir ? 0 : 12 }} animate={{ opacity: 1, x: 0, y: 0 }} exit={{ opacity: 0, transition: { duration: .12 } }} transition={{ duration: .24, ease: [0, 0, .2, 1] }}>
          <div className="v3-layout"><div style={{ minWidth: 0 }}><Outlet /></div><Rail /></div>
        </motion.main>
      </AnimatePresence>
    </div>
    <TabBar />
  </div>;
}
export { Button };
