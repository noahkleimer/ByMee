import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { useReduce } from '../motion/hooks';
import { Asset } from './Icon';
type Fly = { id: number; from: { x: number; y: number }; to: { x: number; y: number }; icon: string; label?: string; done?: () => void };
const Ctx = createContext<(from: DOMRect | { x: number; y: number }, icon: string, to?: { x: number; y: number }, done?: () => void, label?: string) => void>(() => {});
export const useFly = () => useContext(Ctx);
/** Arc flight of a reward chip to the top-bar counters (D8) or avatar (D11). 600ms. */
export function FlyProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Fly[]>([]); const reduce = useReduce();
  const fly = useCallback((from: DOMRect | { x: number; y: number }, icon: string, to?: { x: number; y: number }, done?: () => void, label?: string) => {
    const f = 'width' in from ? { x: from.x + from.width / 2, y: from.y + from.height / 2 } : from; const t = to ?? { x: innerWidth - 140, y: 32 };
    if (reduce) { done?.(); return; } const id = Math.random(); setItems(a => [...a, { id, from: f, to: t, icon, label, done }]);
  }, [reduce]);
  return <Ctx.Provider value={fly}>{children}<div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 130 }}><AnimatePresence>
    {items.map(i => { const mx = (i.from.x + i.to.x) / 2, my = Math.min(i.from.y, i.to.y) - 120; return <motion.div key={i.id} style={{ position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}
      initial={{ x: i.from.x - 16, y: i.from.y - 16, scale: .6, opacity: 1 }} animate={{ x: [i.from.x - 16, mx - 16, i.to.x - 16], y: [i.from.y - 16, my, i.to.y - 16], scale: [.6, 1.3, .8], opacity: [1, 1, .9] }} transition={{ duration: .6, ease: 'easeInOut', times: [0, .5, 1] }}
      onAnimationComplete={() => { i.done?.(); setItems(a => a.filter(x => x.id !== i.id)); }}><Asset name={i.icon} size={32} />{i.label}</motion.div>; })}</AnimatePresence></div></Ctx.Provider>;
}
