import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Bo } from '../brand/Bo';
import { LogoLoader } from '../brand/Logo';
import { Button, Blobs } from '../components/ui';
import { Icon, Asset } from '../components/Icon';
import { buildPath, type LearnerProfile } from '../features/generator';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { unitThemes } from '../lib/util';

const Q: { key: keyof LearnerProfile; title: string; hint: string; options: string[] }[] = [
  { key: 'level', title: 'How much coding have you done before?', hint: 'Any answer is a good start.', options: ['None yet', 'A little', 'Some projects', 'A lot'] },
  { key: 'goal', title: 'Why do you want to learn to code?', hint: 'This shapes the examples you see.', options: ['A new career', 'My current job', 'For fun', 'To build my own idea'] },
  { key: 'minutes', title: 'How much time can you give each day?', hint: 'Short and steady works well.', options: ['5 minutes', '10 minutes', '20 minutes', '30 minutes or more'] },
  { key: 'build', title: 'What do you want to build first?', hint: 'Pick the closest one.', options: ['A website', 'A game', 'A mobile app', 'A tool that saves me time', 'Not sure yet'] },
  { key: 'known', title: 'Do you already know any programming language?', hint: 'We start from what you know.', options: ['No', 'One', 'A few', 'Many'] },
  { key: 'style', title: 'How do you learn best?', hint: 'We mix step types to match.', options: ['Reading, then trying', 'Trying first', 'Fixing broken code', 'Building small projects'] },
  { key: 'target', title: 'What is your target date?', hint: 'No pressure. This sets the pace.', options: ['In a month', 'In 3 months', 'In 6 months', 'No date'] },
];
const suggestions = ['Python', 'JavaScript', 'Swift', 'SQL', 'HTML and CSS', 'Rust', 'C#', 'Web basics', 'Data analysis', 'Game logic'];

export default function Onboarding() {
  const user = useStore(s => s.user), setPath = useStore(s => s.setPath), nav = useNavigate(); const reduce = useReduce();
  const [step, setStep] = useState(0); const [dir, setDir] = useState(1); const [ans, setAns] = useState<Partial<LearnerProfile>>({});
  const [topic, setTopic] = useState(''); const [phase, setPhase] = useState<'ask' | 'build' | 'done' | 'fail'>('ask'); const [built, setBuilt] = useState(0); const unitsRef = useRef<any[]>([]);
  const filtered = useMemo(() => suggestions.filter(s => s.toLowerCase().includes(topic.toLowerCase())), [topic]);
  if (!user) return <Navigate to="/auth" replace />;
  const total = Q.length; const isTopic = step === total; const q = Q[step];
  const go = (d: number) => { setDir(d); setStep(s => s + d); };
  const generate = async () => {
    setPhase('build'); setBuilt(0);
    try { const units = await buildPath(topic.trim(), ans); unitsRef.current = units; const n = units.reduce((a, u) => a + u.nodes.length, 0); let i = 0; const id = setInterval(() => { i++; setBuilt(i); if (i >= n) { clearInterval(id); setTimeout(() => { setPhase('done'); }, 600); } }, reduce ? 10 : 160); }
    catch { setPhase('fail'); }
  };
  const open = () => { setPath(topic.trim(), unitsRef.current, ans); nav('/learn'); };
  const x = reduce ? 0 : 40;
  return <div className="auth-wrap" style={{ alignItems: 'start', paddingTop: 32 }}><Blobs />
    <div className="card" style={{ width: '100%', maxWidth: 640, position: 'relative', zIndex: 1, padding: 32, minHeight: 560 }}>
      <div className="row" style={{ gap: 6, marginBottom: 24 }} role="progressbar" aria-label="Onboarding progress" aria-valuenow={Math.min(step, total)} aria-valuemax={total}>
        {Q.map((_, i) => <div key={i} className="progress" style={{ flex: 1, height: 8 }}><motion.div className="fill" initial={false} animate={{ scaleX: i < step ? 1 : i === step && phase === 'ask' ? .4 : 0 }} transition={spring.gentle} /></div>)}</div>
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        {phase === 'ask' && <motion.div key={step} custom={dir} initial={{ x: dir * x, opacity: 0 }} animate={{ x: 0, opacity: 1, transition: { duration: .26, ease: [0, 0, .2, 1] } }} exit={{ x: -dir * x, opacity: 0, transition: { duration: .22 } }} className="stack" style={{ gap: 20 }}>
          <motion.img src={`/assets/illustrations/onboarding-q${Math.min(step + 1, 7)}.svg`} alt="" width={280} style={{ alignSelf: 'center', borderRadius: 16, width: 280, maxWidth: '100%' }} initial={{ scale: 1.05 }} animate={{ scale: 1 }} />
          {!isTopic ? <>
            <div><h1 className="h2">{q.title}</h1><p className="muted" style={{ marginTop: 4 }}>{q.hint}</p></div>
            <div className="grid grid-2" style={{ gap: 12 }}>{q.options.map((o, i) => <motion.button key={o} className={'answer' + (ans[q.key] === o ? ' selected' : '')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .05 * i }} whileTap={{ scale: .98 }} onClick={() => setAns(a => ({ ...a, [q.key]: o }))} aria-pressed={ans[q.key] === o}><span className="letter">{String.fromCharCode(65 + i)}</span>{o}</motion.button>)}</div>
          </> : <>
            <div><h1 className="h2">What do you want to learn?</h1><p className="muted" style={{ marginTop: 4 }}>Type anything. We decide how to teach it.</p></div>
            <div className="field"><input id="topic" value={topic} onChange={e => setTopic(e.target.value)} placeholder=" " autoComplete="off" /><label htmlFor="topic">Topic</label></div>
            <motion.div layout className="row" style={{ flexWrap: 'wrap', gap: 8 }}><AnimatePresence>{filtered.map(s => <motion.button layout key={s} className={'chip' + (topic === s ? ' selected' : '')} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ duration: .2 }} onClick={() => setTopic(s)} aria-pressed={topic === s}>{topic === s && <Icon name="check" size={14} stroke={3} />}{s}</motion.button>)}</AnimatePresence></motion.div>
          </>}
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <Button variant="ghost" onClick={() => go(-1)} disabled={step === 0}>Back</Button>
            {!isTopic ? <Button onClick={() => go(1)} disabled={!ans[q.key]}>Continue</Button> : <Button variant="accent" onClick={generate} disabled={topic.trim().length < 2}>Build my path</Button>}</div>
        </motion.div>}
        {phase === 'build' && <motion.div key="build" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h1 className="h2">Your path is being built.</h1><LogoLoader />
          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 10 }} aria-hidden>{Array.from({ length: Math.min(built, 15) }).map((_, i) => <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring.bouncy} style={{ width: 20, height: 20, borderRadius: '50%', background: unitThemes[Math.floor(i / 5) % 6][0] }} />)}</div></motion.div>}
        {phase === 'done' && <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Bo state="celebrating" size={160} /><h1 className="h2">Your path is ready.</h1><p className="muted">Built around {topic.trim()}, in short sessions.</p>
          <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bouncy}><Button variant="accent" lg onClick={open}><Icon name="sparkle" size={20} /> Open my path</Button></motion.div></motion.div>}
        {phase === 'fail' && <motion.div key="fail" className="stack" style={{ alignItems: 'center', textAlign: 'center' }}><Bo state="oops" size={160} /><h1 className="h2">We could not build this lesson yet.</h1><p className="muted">Try another topic or try again in a moment.</p>
          <div className="row"><Button onClick={generate}>Try again</Button><Button variant="secondary" onClick={() => setPhase('ask')}>Pick another topic</Button></div></motion.div>}
      </AnimatePresence></div></div>;
}
