import { motion } from 'framer-motion';
import { useRef } from 'react';
import { Asset } from '../components/Icon';
import { Button, Progress } from '../components/ui';
import { useFly } from '../components/Fly';
import { questList, weeklyProgress, type Quest } from '../features/quests';
import { useStore } from '../features/store';
import { useNow, useReduce } from '../motion/hooks';
import { fmtMs } from '../lib/util';

function QuestCard({ q }: { q: Quest }) {
  const claim = useStore(s => s.claimQuest); const fly = useFly(); const ref = useRef<HTMLButtonElement>(null); const complete = q.progress >= q.target;
  return <motion.div className={'card quest' + (complete && !q.claimed ? ' done' : '')} animate={complete && !q.claimed ? { backgroundColor: ['var(--bm-surface)', 'var(--bm-accent-100)', 'var(--bm-surface)', 'var(--bm-accent-100)', 'var(--bm-surface)'] } : {}} transition={{ duration: .8 }}>
    <div className="row" style={{ justifyContent: 'space-between' }}><div><h2 className="h4">{q.label}</h2><p className="body-s muted num">{Math.min(q.progress, q.target)} / {q.target}</p></div>
      {q.claimed ? <span className="chip chip-reward">Claimed</span> : complete ? <Button ref={ref as any} variant="accent" onClick={() => { const r = ref.current!.getBoundingClientRect(); fly(r, 'gem', undefined, () => claim(q.id, q.gems), `+${q.gems}`); }}>Claim</Button> : <span className="chip chip-reward"><Asset name="gem" size={16} /> {q.gems}</span>}</div>
    <div style={{ marginTop: 14 }}><Progress value={Math.min(1, q.progress / q.target)} gold={complete} label={q.label} /></div></motion.div>;
}
export default function Quests() {
  const s = useStore(); const now = useNow(1000); const qs = questList(s); const allDone = qs.every(q => q.claimed); const wk = weeklyProgress(s);
  const end = new Date(); end.setHours(24, 0, 0, 0);
  return <div className="stack" style={{ gap: 24 }}>
    <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><h1 className="h1">Quests</h1><span className="chip" aria-label="Daily reset timer">Resets in <b className="num">{fmtMs(end.getTime() - now)}</b></span></div>
    <div className="stack">{qs.map(q => <QuestCard key={q.id} q={q} />)}
      <div className="card row" style={{ justifyContent: 'space-between' }}><div className="row"><Asset name="chest" size={48} /><div><h2 className="h4">Daily chest</h2><p className="body-s muted">Claim all three quests to open it.</p></div></div>
        <Button variant="accent" disabled={!allDone || s.daily.claimed.includes('chest')} onClick={() => { s.set({ daily: { ...s.daily, claimed: [...s.daily.claimed, 'chest'] } }); s.openChest('Daily quests'); }}>{s.daily.claimed.includes('chest') ? 'Opened' : 'Open'}</Button></div></div>
    <div className="card" style={{ background: 'linear-gradient(135deg, var(--bm-primary-50), var(--bm-accent-100))' }}><div className="row" style={{ justifyContent: 'space-between' }}><div style={{ flex: 1 }}><p className="caption">Weekly quest</p><h2 className="h3" style={{ margin: '4px 0 12px' }}>Finish 5 nodes this week</h2><Progress value={Math.min(1, wk / 5)} gold={wk >= 5} label="Weekly quest" /><p className="body-s muted num" style={{ marginTop: 6 }}>{Math.min(5, wk)} / 5</p></div><Asset name="chest" size={72} /></div>
      {wk >= 5 && !s.daily.claimed.includes('weekly-' + s.week) && <div style={{ marginTop: 12 }}><Button variant="accent" onClick={() => { s.set({ daily: { ...s.daily, claimed: [...s.daily.claimed, 'weekly-' + s.week] } }); s.openChest('Weekly quest'); }}>Open weekly chest</Button></div>}</div></div>;
}
