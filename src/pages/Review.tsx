import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Bo } from '../brand/Bo';
import { Button, EmptyState, Modal } from '../components/ui';
import { StepView } from './Lesson';
import { evaluate, type Answer, type Verdict } from '../features/evaluate';
import { useStore, type Mistake } from '../features/store';
import { promptOf } from '../features/generator';
import { spring } from '../motion/motion';

function Retry({ m, onClose }: { m: Mistake; onClose: (ok: boolean) => void }) {
  const [a, setA] = useState<Answer>(m.step.type === 'reorder' ? [...m.step.lines].reverse() : null); const [v, setV] = useState<Verdict | null>(null);
  return <div className="stack"><StepView step={m.step} answer={a} setAnswer={setA} verdict={v} locked={!!v} />
    {v && <p className="feedback" style={{ background: v.ok ? 'var(--bm-success-100)' : 'var(--bm-danger-100)', color: 'var(--bm-ink-900)' }} role="status">{v.ok ? 'Correct.' : 'Not yet.'} {v.why}</p>}
    <div className="row" style={{ justifyContent: 'flex-end' }}>{!v ? <Button disabled={a === null && m.step.type !== 'reorder'} onClick={() => setV(evaluate(m.step, a))}>Check</Button> : v.ok ? <Button onClick={() => onClose(true)}>Done</Button> : <Button onClick={() => { setV(null); setA(null); }}>Try again</Button>}</div></div>;
}
export default function Review() {
  const { mistakes, removeMistake, toast } = useStore(); const [open, setOpen] = useState<Mistake | null>(null);
  if (!mistakes.length) return <EmptyState art={<Bo state="happy" size={96} />} title="No mistakes to review. Nice work." body="When something goes wrong in a lesson, it shows up here so you can try it again." cta="Back to Learn" to="/learn" />;
  return <div className="stack" style={{ gap: 20 }}><h1 className="h1">Review mistakes</h1>
    <AnimatePresence initial={false}>{mistakes.map(m => <motion.div key={m.id} layout exit={{ height: 0, opacity: 0, marginBottom: -20 }} transition={spring.settle} style={{ overflow: 'hidden' }}>
      <div className="card"><p className="caption">{m.step.type}</p><h2 className="h4" style={{ margin: '4px 0 8px' }}>{promptOf(m.step)}</h2><p className="muted body-s">Saved {new Date(m.at).toLocaleDateString()}</p><div style={{ marginTop: 12 }}><Button variant="secondary" onClick={() => setOpen(m)}>Try again</Button></div></div></motion.div>)}</AnimatePresence>
    <Modal open={!!open} onClose={() => setOpen(null)} title="Retry mistake">{open && <Retry m={open} onClose={ok => { if (ok) { removeMistake(open.id); toast('success', 'Fixed. Removed from your list.'); } setOpen(null); }} />}</Modal></div>;
}
