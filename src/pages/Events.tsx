import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bo } from '../brand/Bo';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/ui';
import { activeEvent, eventDayIndex, eventDays } from '../features/events';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';

export default function Events() {
  const ev = activeEvent(); const s = useStore(); const reduce = useReduce();
  if (!ev) return <EmptyState art={<Bo state="idle" size={96} />} title="No event right now" body="Check back soon for the next one." cta="Back to Learn" to="/learn" />;
  const today = eventDayIndex(ev); const n = eventDays(ev);
  return <div className="stack" style={{ gap: 24 }}>
    <div className="card" style={{ padding: 0, overflow: 'hidden', border: 0 }}><div style={{ background: `url(${ev.banner}) center/cover`, color: '#fff', padding: '48px 28px' }}><p className="caption" style={{ color: '#fff' }}>Event</p><h1 className="h1" style={{ color: '#fff' }}>{ev.name}</h1><p>{ev.rewards}. Ends {new Date(ev.end).toLocaleDateString()}.</p></div></div>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 12 }}>{Array.from({ length: n }, (_, i) => { const id = `${ev.id}:${i}`; const claimed = s.eventClaims.includes(id); const isToday = i === today; const future = i > today;
      return <motion.button key={id} className="card" disabled={future || claimed || !isToday && !claimed && i < today && false} aria-label={`Day ${i + 1}: ${claimed ? 'opened' : future ? 'locked' : 'ready to open'}`} style={{ aspectRatio: '1', display: 'grid', placeItems: 'center', padding: 8, background: claimed ? 'var(--bm-success-100)' : future ? 'var(--bm-ink-100)' : 'var(--bm-accent-100)' }} animate={isToday && !claimed && !reduce ? { rotate: [0, -6, 6, -4, 0] } : {}} transition={{ duration: 1, repeat: Infinity, repeatDelay: 1.5 }} whileTap={{ scale: .95 }}
        onClick={() => { s.set({ eventClaims: [...s.eventClaims, id] }); s.openChest(`${ev.name} · day ${i + 1}`); }}>
        <div style={{ textAlign: 'center' }}><Icon name={claimed ? 'check' : future ? 'lock' : 'gift'} size={28} style={{ color: claimed ? 'var(--bm-success-500)' : 'var(--bm-ink-700)' }} /><div className="body-s num">Day {i + 1}</div></div></motion.button>; })}</div>
    <Link to="/learn" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>Back to Learn</Link></div>;
}
