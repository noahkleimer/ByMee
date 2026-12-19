import { useEffect, useRef, useState } from 'react';
import { useStore } from '../features/store';
/** Combined reduced-motion decision: OS preference unless the setting overrides it (G4). */
export function useReduce(): boolean {
  const m = useStore(s => s.motion);
  const [os, setOs] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'); const f = () => setOs(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  return m === 'on' ? true : m === 'off' ? false : os;
}
/** True once element has entered the viewport (once). */
export function useInViewOnce<T extends Element>(amount = .15) {
  const ref = useRef<T>(null); const [seen, setSeen] = useState(false);
  useEffect(() => { const el = ref.current; if (!el || seen) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: amount }); io.observe(el); return () => io.disconnect(); }, [seen, amount]);
  return [ref, seen] as const;
}
/** Pause ambient CSS loops when the tab is hidden or element is off-screen (G1). */
export function useAmbientPause<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return; let vis = true, hid = false;
    const apply = () => el.classList.toggle('bm-paused', !vis || hid);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; apply(); });
    const dv = () => { hid = document.hidden; apply(); };
    io.observe(el); document.addEventListener('visibilitychange', dv); return () => { io.disconnect(); document.removeEventListener('visibilitychange', dv); };
  }, []);
  return ref;
}
export function useNow(ms = 1000) { const [n, setN] = useState(Date.now()); useEffect(() => { const i = setInterval(() => setN(Date.now()), ms); return () => clearInterval(i); }, [ms]); return n; }
