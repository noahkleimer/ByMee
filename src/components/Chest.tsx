import { motion, useAnimation } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Asset } from './Icon';
import { Button, Confetti } from './ui';
import { useReduce } from '../motion/hooks';
import { useStore, type Reward } from '../features/store';
import { Bo } from '../brand/Bo';
import { Burst } from './Celebrate';
import { spring, ease } from '../motion/motion';

const names = { gem: 'Gems', xp: 'XP', freeze: 'Streak freeze' } as const;
const icons = { gem: 'gem', xp: 'xp-star', freeze: 'chest' } as const;

/** Chest (C14) with the F5.7 opening sequence. Click to open; a tap while opening skips to the end state (G3). */
export function Chest({ rewards, onCollect, reason }: { rewards: Reward[]; onCollect: () => void; reason: string }) {
  const reduce = useReduce(); const lid = useAnimation(); const shake = useAnimation(); const beam = useAnimation();
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>('closed');
  const [boom, setBoom] = useState(false);
  const open = async () => {
    if (phase === 'open') return; if (phase === 'opening') { lid.stop(); setPhase('open'); return; }
    setPhase('opening');
    if (reduce) { setPhase('open'); setBoom(false); return; }
    await shake.start({ rotate: [0, -2, 2, -3, 3, -5, 5, -7, 7, 0], scale: [1, 1.02, 1.02, 1.04, 1.04, 1.06, 1.06, 1.1, 1.1, .92], transition: { duration: .75 } });
    shake.start({ scale: [.92, 1.08, 1], transition: { duration: .35 } });
    lid.start({ rotate: -70, y: -14, transition: { type: 'spring', stiffness: 260, damping: 12 } });
    beam.start({ scaleY: 1, opacity: .7, transition: { duration: .3, delay: .1 } });
    setTimeout(() => { setPhase('open'); setBoom(true); }, 350);
  };
  useEffect(() => { document.title = 'ByMe · Chest'; }, []);
  return (
    <div style={{ textAlign: 'center' }}>
      <Confetti run={boom} />
      <p className="caption" style={{ color: 'inherit', opacity: .8, marginBottom: 8 }}>{reason}</p>
      <div style={{ marginBottom: 8 }}><Bo state={phase === 'open' ? 'celebrating' : 'idle'} size={96} /></div>
      <div style={{ position: 'relative' }}>
      {phase !== 'closed' && !reduce && <motion.div className="chest-rays" aria-hidden initial={{ opacity: 0, scale: .4, rotate: 0 }} animate={{ opacity: 1, scale: 1, rotate: 360 }} transition={{ opacity: { duration: .4 }, scale: { duration: .5 }, rotate: { duration: 14, repeat: Infinity, ease: 'linear' } }} />}
      <button onClick={open} aria-label={phase === 'closed' ? 'Open chest' : 'Chest'} className="chestwrap" style={{ border: 0, background: 'none', padding: 0, display: 'block', animation: phase === 'closed' && !reduce ? 'bm-float-chest 2.4s ease-in-out infinite' : undefined }}>
        <motion.div animate={shake} style={{ position: 'absolute', inset: 0 }}>
          <motion.div animate={beam} initial={{ scaleY: 0, opacity: 0 }} style={{ position: 'absolute', left: '15%', right: '15%', bottom: '40%', height: '120%', transformOrigin: 'bottom', background: 'linear-gradient(to top, rgba(255,229,138,.9), transparent)', clipPath: 'polygon(30% 100%, 70% 100%, 100% 0, 0 0)' }} />
          <img src="/assets/rewards/chest-body.svg" alt="" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%' }} />
          <motion.img src="/assets/rewards/chest-lid.svg" alt="" animate={lid} initial={{ rotate: 0 }} style={{ position: 'absolute', left: 0, right: 0, bottom: '58%', width: '100%', transformOrigin: '2% 90%' }} />
        </motion.div>
        <Burst run={phase === 'open'} count={26} radius={190} size={14} shape="mix" colors={['#FFC93C', '#7B6CFF', '#2BD46B', '#FF9F1C', '#5FA2FF']} />
      </button>
      {phase === 'closed' && !reduce && <motion.p className="caption" style={{ color: 'var(--bm-accent-400)', marginTop: 10 }} animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>Tap to open</motion.p>}
      </div>
      <div style={{ minHeight: 160, marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }} aria-live="polite">
        {phase === 'open' && rewards.map((r, i) => (
          <motion.div key={i} className="rewardcard" initial={reduce ? { opacity: 0 } : { y: -120, opacity: 0, scale: .3, rotateY: 180, rotate: (i - 1) * 25 }} animate={{ y: 0, opacity: 1, scale: 1, rotateY: 0, rotate: reduce ? 0 : (i - (rewards.length - 1) / 2) * 5 }} transition={reduce ? { duration: .16 } : { ...spring.bouncy, delay: i * .1 }}>
            <Asset name={icons[r.kind]} size={48} /><div className="h3 num">{r.kind === 'freeze' ? '1' : `+${r.amount}`}</div><div className="body-s muted">{names[r.kind]}</div>
          </motion.div>))}
        
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: phase === 'open' ? 1 : 0 }} transition={{ delay: reduce ? 0 : .6 }} style={{ marginTop: 16, pointerEvents: phase === 'open' ? 'auto' : 'none' }}>
        <Button variant="accent" lg onClick={onCollect}>Collect</Button>
      </motion.div>
    </div>
  );
}

/** Global chest overlay: shown whenever the store holds a pending chest. */
export function ChestOverlay() {
  const chest = useStore(s => s.pendingChest), claim = useStore(s => s.claimChest), toast = useStore(s => s.toast);
  if (!chest) return null;
  return <div className="results" role="dialog" aria-modal="true" aria-label="Reward chest" style={{ zIndex: 150 }}><div style={{ position: 'relative', zIndex: 1 }}><Chest rewards={chest.rewards} reason={chest.reason} onCollect={() => { claim(); toast('reward', 'Rewards added to your account.'); }} /></div></div>;
}
