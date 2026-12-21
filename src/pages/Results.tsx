import { AnimatePresence, motion } from 'framer-motion';
import { Burst, StreakSplash } from '../components/Celebrate';
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Bo } from '../brand/Bo';
import { Asset, Icon } from '../components/Icon';
import { Button, Confetti, CountUp, LightRays, Ring, Typewriter } from '../components/ui';
import { useReduce } from '../motion/hooks';
import { starReveal } from '../motion/variants';
import { useStore } from '../features/store';
import { fmtMs, dayKey } from '../lib/util';

export default function Results() {
  const { state } = useLocation() as any; const nav = useNavigate(); const reduce = useReduce(); const mistakes = useStore(s => s.mistakes.length);
  const [boom, setBoom] = useState(false); const [streakOpen, setStreakOpen] = useState(false);
  const done = () => { if (state?.streakGrew && !streakOpen) { setStreakOpen(true); return; } nav('/learn', { replace: true, state: { justDone: state?.nodeId } }); };
  const perfect = state?.accuracy >= 1; const milestone = state?.streakGrew && state?.streak > 0 && state.streak % 5 === 0;
  useEffect(() => { document.title = 'ByMe · Results'; if (perfect || milestone) { const t = setTimeout(() => setBoom(true), 500); return () => clearTimeout(t); } }, []);
  if (!state) return <Navigate to="/learn" replace />;
  return <motion.div className="results" initial={{ y: reduce ? 0 : '100%', opacity: reduce ? 0 : 1 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: reduce ? .16 : .48, ease: [0, 0, .2, 1] }}>
    <LightRays /><Confetti run={boom} />
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 1, maxWidth: 620, gap: 20 }}>
      <Bo state={perfect ? 'proud' : 'happy'} size={160} />
      <h1 className="h1">{perfect ? 'A perfect run.' : 'Node complete.'}</h1><p style={{ opacity: .9 }}>{state.title}</p>
      <div className="row" style={{ gap: 12 }} aria-label={`${state.stars} of 3 stars`} role="img">{[0, 1, 2].map(i => <motion.span key={i} {...(i < state.stars ? starReveal(i + 1) : { initial: { opacity: .3 }, animate: { opacity: .3 } })} style={{ display: 'inline-flex', position: 'relative', filter: i < state.stars ? undefined : 'grayscale(1)' }}><Asset name="xp-star" size={56} />{i < state.stars && <Burst count={10} radius={60} size={8} shape="star" delay={.35 + i * .15} colors={['#FFC93C', '#FFE07A', '#FF9F1C']} />}</motion.span>)}</div>
      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        <div className="restat"><div className="caption" style={{ color: '#fff' }}>XP</div><motion.div className="h1 num" initial={{ scale: 1 }} animate={{ scale: [1, 1.08, 1] }} transition={{ delay: .9, duration: .3 }}>+<CountUp to={state.xp} /></motion.div></div>
        <div className="restat"><div className="caption" style={{ color: '#fff' }}>Accuracy</div><Ring value={state.accuracy} size={84} /></div>
        <div className="restat"><div className="caption" style={{ color: '#fff' }}>Time</div><div className="h1 num"><Typewriter text={fmtMs(state.ms)} per={60} cursor={false} /></div></div></div>
      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center' }}><Button variant="accent" lg onClick={done}>Continue</Button>
        {mistakes > 0 && <Button variant="secondary" lg onClick={() => nav('/review', { replace: true })}>Review mistakes</Button>}</div>
    </div>
    <AnimatePresence>{streakOpen && <StreakSplash count={state.streak} onDone={done} />}</AnimatePresence></motion.div>;
}
