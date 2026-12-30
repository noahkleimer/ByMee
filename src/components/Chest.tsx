import { motion, useAnimation } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Asset } from './Icon';
import { Button, Confetti } from './ui';
import { useReduce } from '../motion/hooks';
import { useStore, type Reward } from '../features/store';
import { Bo } from '../brand/Bo';
import { Burst, RollNumber } from './Celebrate';
import { ChestArt, TIER_NAME, type ChestTier } from './ChestArt';
import { spring } from '../motion/motion';

const names = { gem: 'Gems', xp: 'XP', freeze: 'Streak freeze' } as const;
const icons = { gem: 'gem', xp: 'xp-star', freeze: 'streak-flame' } as const;
const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* not available */ } };

/** Coins and gems thrown out of the chest, rising and falling back under gravity. */
function Fountain({ count }: { count: number }) {
  const parts = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - .5) * 360, up: 110 + Math.random() * 190, down: 90 + Math.random() * 120,
    s: 12 + Math.random() * 12, d: .9 + Math.random() * .6, delay: i * .022, spin: 2 + Math.floor(Math.random() * 3),
    gem: i % 6 === 5, c: ['#45D6FF', '#3FE08A', '#FF5A7A', '#B585FF'][i % 4],
  })), [count]);
  return <span aria-hidden className="fountain">{parts.map((p, i) => <motion.i key={i} className={p.gem ? 'gem' : 'coin'} style={{ width: p.s, height: p.s, marginLeft: -p.s / 2, ...(p.gem ? { background: p.c } : {}) }}
    initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: [0, p.x * .6, p.x], y: [0, -p.up, p.down], opacity: [1, 1, 0], rotateY: p.gem ? 0 : 360 * p.spin, rotate: p.gem ? 360 : 0 }}
    transition={{ duration: p.d, delay: p.delay, times: [0, .42, 1], x: { duration: p.d, delay: p.delay, ease: 'linear' }, y: { duration: p.d, delay: p.delay, times: [0, .42, 1], ease: ['easeOut', 'easeIn'] } }} />)}</span>;
}

/** Three taps charge the chest, the third bursts it open. */
export function Chest({ rewards, onCollect, reason, tier = 'wood' }: { rewards: Reward[]; onCollect: () => void; reason: string; tier?: ChestTier }) {
  const reduce = useReduce(); const shake = useAnimation();
  const [charge, setCharge] = useState(0); const [open, setOpen] = useState(false);
  const tap = () => {
    if (open) return;
    const n = reduce ? 3 : charge + 1; setCharge(n);
    if (n < 3) {
      buzz(20 * n);
      shake.start({ rotate: [0, -5 * n, 5 * n, -3 * n, 3 * n, 0], scaleX: [1, 1 + .07 * n, .97, 1.02, 1], scaleY: [1, 1 - .07 * n, 1.04, .99, 1], y: [0, 0, -12 * n, 0, 0], transition: { duration: .5 } });
      return;
    }
    buzz([30, 40, 90]); setOpen(true);
    if (!reduce) shake.start({ scaleX: [1.2, .9, 1.05, 1], scaleY: [.75, 1.14, .96, 1], y: [8, -26, 0, 0], transition: { duration: .55 } });
  };
  useEffect(() => { document.title = 'ByMe · Chest'; }, []);
  return (
    <div className={`chestscene tier-${tier}`}>
      <Confetti run={open && !reduce} />
      {open && !reduce && <motion.div className="chest-flash" aria-hidden initial={{ opacity: .9 }} animate={{ opacity: 0 }} transition={{ duration: .5 }} />}
      <h2 className="h2">{TIER_NAME[tier]}</h2>
      <p className="body-s" style={{ opacity: .8, marginBottom: 4 }}>{reason}</p>
      <Bo state={open ? 'celebrating' : charge === 2 ? 'oops' : 'happy'} size={76} />
      <motion.div className="chestwrap" initial={reduce ? false : { y: -260, scaleY: 1.2 }} animate={{ y: 0, scaleY: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 13 }}>
        {(charge > 0 || open) && !reduce && <motion.div className="chest-rays" aria-hidden initial={{ opacity: 0, scale: .3 }} animate={{ opacity: open ? 1 : charge * .25, scale: open ? 1 : .55, rotate: 360 }} transition={{ opacity: { duration: .3 }, scale: { duration: .5 }, rotate: { duration: 12, repeat: Infinity, ease: 'linear' } }} />}
        <button onClick={tap} aria-label={open ? 'Chest, open' : `Tap to open, ${3 - charge} to go`} className="chestbtn">
          <motion.span animate={shake} style={{ display: 'block', transformOrigin: '50% 100%' }}><ChestArt tier={tier} open={open} charge={charge} size={260} /></motion.span>
        </button>
        {charge > 0 && !open && <Burst key={charge} count={6 + charge * 5} radius={90 + charge * 35} size={9} colors={['#FFF0A8', '#FFC93C']} shape="star" />}
        {open && <><Burst count={30} radius={220} size={15} shape="mix" colors={['#FFC93C', '#7B6CFF', '#2BD46B', '#FF9F1C', '#5FA2FF']} />{!reduce && <Fountain count={tier === 'royal' ? 44 : tier === 'steel' ? 34 : 26} />}</>}
      </motion.div>
      {!open && <div className="chargedots">
        <span aria-hidden>{[0, 1, 2].map(i => <motion.i key={i} className={i < charge ? 'on' : ''} animate={{ scale: i < charge ? [1, 1.6, 1.15] : 1 }} />)}</span>
        <motion.p animate={reduce ? {} : { scale: [1, 1.08, 1] }} transition={{ duration: 1, repeat: Infinity }}>{['Tap the chest', 'Again', 'One more'][charge]}</motion.p>
      </div>}
      <div className="rewardrow" aria-live="polite">
        {open && rewards.map((r, i) => (
          <motion.div key={i} className="rewardcard" initial={reduce ? { opacity: 0 } : { y: -190, opacity: 0, scale: .2, rotateY: 540 }} animate={{ y: 0, opacity: 1, scale: 1, rotateY: 0, rotate: reduce ? 0 : (i - (rewards.length - 1) / 2) * 6 }} transition={reduce ? { duration: .16 } : { ...spring.bouncy, delay: .55 + i * .22 }}>
            <Asset name={icons[r.kind]} size={48} /><div className="h3 num">+<RollNumber from={r.kind === 'freeze' ? 1 : 0} to={r.amount} delay={reduce ? 0 : 1 + i * .22} /></div><div className="body-s muted">{names[r.kind]}</div>
          </motion.div>))}
      </div>
      <motion.div initial={false} animate={{ opacity: open ? 1 : 0, y: open ? 0 : 20 }} transition={{ delay: reduce || !open ? 0 : 1.3 }} style={{ pointerEvents: open ? 'auto' : 'none' }}>
        <Button variant="accent" lg onClick={onCollect} disabled={!open}>Collect</Button>
      </motion.div>
    </div>
  );
}

/** Global chest overlay: shown whenever the store holds a pending chest. */
export function ChestOverlay() {
  const chest = useStore(s => s.pendingChest), claim = useStore(s => s.claimChest), toast = useStore(s => s.toast);
  if (!chest) return null;
  return <div className="results" role="dialog" aria-modal="true" aria-label="Reward chest" style={{ zIndex: 150 }}><div style={{ position: 'relative', zIndex: 1 }}><Chest key={chest.reason} tier={chest.tier} rewards={chest.rewards} reason={chest.reason} onCollect={() => { claim(); toast('reward', 'Rewards added to your account.'); }} /></div></div>;
}
