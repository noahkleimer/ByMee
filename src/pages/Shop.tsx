import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { Bo } from '../brand/Bo';
import { Asset } from '../components/Icon';
import { Button, Modal, Tooltip } from '../components/ui';
import { useFly } from '../components/Fly';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';

export const items = [
  { id: 'frame', name: 'Spin frame', price: 50, kind: 'Profile frame', art: 'ring' }, { id: 'cap', name: 'Cap for Bo', price: 20, kind: 'Outfit', art: 'cap' },
  { id: 'scarf', name: 'Scarf for Bo', price: 30, kind: 'Outfit', art: 'scarf' }, { id: 'shades', name: 'Shades for Bo', price: 40, kind: 'Outfit', art: 'shades' },
  { id: 'freeze', name: 'Streak freeze', price: 15, kind: 'Boost', art: 'freeze' }, { id: 'crown', name: 'Little crown', price: 60, kind: 'Outfit', art: 'crown' },
];
function Art({ a, hover }: { a: string; hover: boolean }) {
  const reduce = useReduce();
  return <div style={{ height: 96, display: 'grid', placeItems: 'center' }}>
    {a === 'ring' ? <div className="avatar ring" style={{ width: 56, height: 56 }} /> : a === 'freeze' ? <Asset name="chest" size={56} /> :
      <motion.div animate={hover && !reduce ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 1.2 }}><div style={{ position: 'relative' }}><Bo state="idle" size={72} animated={false} /><span style={{ position: 'absolute', top: a === 'cap' || a === 'crown' ? -2 : 34, left: 18, width: 36, height: a === 'shades' ? 8 : 12, borderRadius: a === 'scarf' ? 6 : 4, background: a === 'scarf' ? '#F43F5E' : a === 'shades' ? '#1B1640' : '#FFC93C', ...(a === 'scarf' ? { top: 58 } : {}) }} /></div></motion.div>}</div>;
}
export default function Shop() {
  const s = useStore(); const fly = useFly(); const [sel, setSel] = useState<typeof items[0] | null>(null); const [hover, setHover] = useState<string | null>(null); const [shake, setShake] = useState<string | null>(null); const btn = useRef<HTMLButtonElement>(null);
  const buy = () => { if (!sel) return; const r = btn.current?.getBoundingClientRect(); let ok = false; if (sel.id === 'freeze') { ok = s.gems >= sel.price; if (ok) s.set({ gems: s.gems - sel.price, streak: { ...s.streak, freezes: s.streak.freezes + 1 } }); } else ok = s.buy(sel.id, sel.price); if (ok) { if (r) fly(r, 'gem', { x: 40, y: 40 }); s.toast('reward', `${sel.name} is yours.`); } setSel(null); };
  return <div className="stack" style={{ gap: 24 }}><div className="row" style={{ justifyContent: 'space-between' }}><h1 className="h1">Shop</h1><span className="chip chip-reward"><Asset name="gem" size={18} /> <b className="num">{s.gems}</b></span></div>
    <div className="grid shopgrid">{items.map(it => { const owned = s.owned.includes(it.id); const poor = s.gems < it.price;
      return <motion.div key={it.id} className="card card-hover stack" style={{ gap: 8 }} onMouseEnter={() => setHover(it.id)} onMouseLeave={() => setHover(null)} whileHover={{ y: -4 }}>
        <Art a={it.art} hover={hover === it.id} /><div><p className="caption">{it.kind}</p><h2 className="h4">{it.name}</h2></div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <Tooltip text={poor && !owned ? 'Earn gems from quests and chests.' : undefined}><motion.span className="chip chip-reward" animate={shake === it.id ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: .3 }}><Asset name="gem" size={16} /> {it.price}</motion.span></Tooltip>
          {owned && it.id !== 'freeze' ? <Button variant="secondary" onClick={() => s.set({ equipped: s.equipped === it.id ? null : it.id })}>{s.equipped === it.id ? 'Equipped' : 'Equip'}</Button> : <Button onClick={() => { if (poor) { setShake(it.id); setTimeout(() => setShake(null), 400); s.toast('info', 'Not enough gems yet. Quests and chests give more.'); } else setSel(it); }}>Buy</Button>}</div></motion.div>; })}</div>
    <Modal open={!!sel} onClose={() => setSel(null)} title="Confirm purchase">{sel && <><h2 className="h3">Buy {sel.name}?</h2><p className="muted" style={{ margin: '8px 0 20px' }}>It costs {sel.price} gems. You have {s.gems}.</p><div className="row" style={{ justifyContent: 'flex-end' }}><Button variant="secondary" onClick={() => setSel(null)}>Not now</Button><Button ref={btn as any} onClick={buy}>Buy for {sel.price}</Button></div></>}</Modal></div>;
}
