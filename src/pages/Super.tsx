import { motion } from 'framer-motion';
import { useState } from 'react';
import { Bo } from '../brand/Bo';
import { Icon, Asset } from '../components/Icon';
import { Button, Segmented } from '../components/ui';
import { useStore } from '../features/store';
import { useAmbientPause, useReduce } from '../motion/hooks';
import { listChild, listParent } from '../motion/variants';

export default function Super() {
  const s = useStore(); const [yearly, setYearly] = useState(true); const reduce = useReduce(); const ref = useAmbientPause<HTMLDivElement>();
  const parts = useState(() => Array.from({ length: 12 }, (_, i) => ({ x: (i * 83) % 100, d: 14 + (i * 7) % 9, dl: (i * 3) % 10 })))[0];
  return <div ref={ref} className="stack" style={{ gap: 32, position: 'relative' }}>
    {!reduce && <div className="ambient" aria-hidden>{parts.map((p, i) => <i key={i} style={{ position: 'absolute', left: `${p.x}%`, bottom: -10, width: 8, height: 8, borderRadius: '50%', background: 'var(--bm-accent-400)', animation: `bm-rise-particle ${p.d}s ${p.dl}s linear infinite` }} />)}</div>}
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', position: 'relative' }}>
      <motion.div animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'relative' }}><Icon name="crown" size={44} style={{ position: 'absolute', top: -24, left: '50%', transform: 'translateX(-50%) rotate(-6deg)', color: 'var(--bm-accent-400)', zIndex: 1 }} /><Bo state="proud" size={160} /></motion.div>
      <h1 className="display-l">Go Super.</h1><p className="body-l muted">Practice without waiting. Keep your streak safe.</p></div>
    <motion.ul className="stack" variants={listParent} initial="hidden" animate="show" style={{ padding: 0, margin: 0, listStyle: 'none', position: 'relative', gap: 10 }}>{['Unlimited energy', 'No waiting between sessions', 'All units', 'A streak freeze included each week'].map(b => <motion.li key={b} variants={listChild} className="card row"><Icon name="check" style={{ color: 'var(--bm-success-500)' }} stroke={3} />{b}</motion.li>)}</motion.ul>
    <div style={{ textAlign: 'center', position: 'relative' }}><Segmented id="plan" value={yearly ? 'y' : 'm'} onChange={v => setYearly(v === 'y')} options={[{ value: 'm', label: 'Monthly' }, { value: 'y', label: 'Yearly' }]} /></div>
    <div className="grid grid-2" style={{ position: 'relative' }}>
      <div className="card" style={{ borderColor: !yearly ? 'var(--bm-primary-500)' : undefined, borderWidth: !yearly ? 2 : 1 }}><h2 className="h3">Monthly</h2><p className="display-l num">$9.99</p><p className="muted">per month</p></div>
      <div className="card" style={{ position: 'relative', borderColor: yearly ? 'var(--bm-primary-500)' : undefined, borderWidth: yearly ? 2 : 1 }}><motion.span className="chip chip-reward" animate={reduce ? {} : { scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ position: 'absolute', top: -14, right: 16 }}>Best value</motion.span><h2 className="h3">Yearly</h2><p className="display-l num">$59.99</p><p className="muted">per year</p></div></div>
    <div style={{ position: 'relative' }} className="stack">
      {s.superOn ? <div className="card" role="status"><b>Super is on (demo).</b> <Button variant="secondary" onClick={() => s.set({ superOn: false })}>Turn off</Button></div> :
        <Button lg block className="shinebtn" onClick={() => { s.set({ superOn: true }); s.toast('info', 'Demo only: no payment service is connected, so nothing was charged.'); }}>Start 7-day free trial</Button>}
      <p className="body-s muted" style={{ textAlign: 'center' }}>7 days free, then $9.99 per month, or $59.99 per year. Renews automatically. Cancel anytime in your account settings.</p>
      <p className="body-s" style={{ textAlign: 'center' }}><a href="#" onClick={e => { e.preventDefault(); s.toast('info', 'No purchases to restore on this device.'); }}>Restore purchases</a> · <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a> · <a href="#" onClick={e => e.preventDefault()}>Terms of Use</a></p></div></div>;
}
export { Asset };
