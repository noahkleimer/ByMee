import { MPath } from '../motion/motion';
import { AnimatePresence, motion, animate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { forwardRef, useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useReduce, useInViewOnce } from '../motion/hooks';
import { spring, ease } from '../motion/motion';
import { modalPop, sheetUp } from '../motion/variants';
import { useStore } from '../features/store';
import { Icon } from './Icon';
import { cx } from '../lib/util';

/* ---------- Button (C1, F5.1, F5.15, F5.17) ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'; lg?: boolean; block?: boolean; loading?: boolean; to?: string; magnetic?: boolean; success?: boolean };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = 'primary', lg, block, loading, to, magnetic, success, className, children, onClick, ...rest }, fref) {
  const reduce = useReduce(); const ref = useRef<HTMLElement>(null);
  const setRef = (el: HTMLElement | null) => { (ref as any).current = el; if (typeof fref === 'function') fref(el as any); else if (fref) (fref as any).current = el; };
  const mx = useSpring(0, spring.gentle as any), my = useSpring(0, spring.gentle as any);
  const [w, setW] = useState<number | undefined>();
  useEffect(() => { if (loading && ref.current) setW(ref.current.getBoundingClientRect().width); if (!loading) setW(undefined); }, [loading]);
  const ripple = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return; const el = e.currentTarget; const r = el.getBoundingClientRect(); const s = Math.max(r.width, r.height);
    const sp = document.createElement('span'); sp.className = 'ripple'; Object.assign(sp.style, { width: s + 'px', height: s + 'px', left: e.clientX - r.left - s / 2 + 'px', top: e.clientY - r.top - s / 2 + 'px' });
    el.appendChild(sp); setTimeout(() => sp.remove(), 520);
  };
  const move = (e: React.MouseEvent) => { if (!magnetic || reduce || !ref.current) return; const r = ref.current.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); mx.set(Math.max(-6, Math.min(6, dx / 8))); my.set(Math.max(-6, Math.min(6, dy / 8))); };
  const leave = () => { mx.set(0); my.set(0); };
  const cls = cx('btn', `btn-${variant}`, lg && 'btn-lg', block && 'btn-block', className);
  const common = { whileHover: reduce || rest.disabled ? undefined : { y: -2 }, whileTap: rest.disabled ? undefined : { scale: .98 }, transition: spring.snappy, style: { x: mx, y: my, width: w } as any, onMouseMove: move, onMouseLeave: leave, className: cls };
  const inner = <>
    <span style={{ opacity: loading || success ? 0 : 1, display: 'inline-flex', alignItems: 'center', gap: 8, transition: 'opacity .16s' }}>{children}</span>
    {loading && <span className="dots" style={{ position: 'absolute' }} aria-label="Loading"><i /><i /><i /></span>}
    {success && !loading && <svg width="22" height="22" viewBox="0 0 24 24" style={{ position: 'absolute' }} aria-hidden><MPath d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .3 }} /></svg>}
  </>;
  if (to) return <motion.span style={{ display: block ? 'block' : 'inline-block' }} {...{ whileHover: common.whileHover, whileTap: common.whileTap, transition: common.transition }}><Link ref={setRef as any} to={to} className={cls} onClick={ripple as any} style={{ x: undefined } as any}>{inner}</Link></motion.span>;
  return <motion.button ref={setRef as any} {...(common as any)} {...(rest as any)} disabled={rest.disabled || loading} onClick={e => { ripple(e); onClick?.(e); }}>{inner}</motion.button>;
});

/* ---------- Counter (C15, F3.5, F5.5, F5.37) ---------- */
export function CountUp({ to, ms = 800, suffix = '', start = true }: { to: number; ms?: number; suffix?: string; start?: boolean }) {
  const reduce = useReduce(); const mv = useMotionValue(0); const out = useTransform(mv, v => Math.round(v).toLocaleString() + suffix);
  const [txt, setTxt] = useState(reduce ? to.toLocaleString() + suffix : '0' + suffix);
  useEffect(() => out.on('change', setTxt), [out]);
  useEffect(() => { if (!start) return; if (reduce) { setTxt(to.toLocaleString() + suffix); return; } const c = animate(mv, to, { duration: ms / 1000, ease: [0, 0, .2, 1] }); return () => c.stop(); }, [to, start, reduce]);
  return <span className="num">{txt}</span>;
}
export function CountOnView({ to, suffix, ms }: { to: number; suffix?: string; ms?: number }) { const [r, seen] = useInViewOnce<HTMLSpanElement>(); return <span ref={r}><CountUp to={to} suffix={suffix} ms={ms} start={seen} /></span>; }

/** Rolling number pill used in the top bar. Shows +N floater on increase. */
export function Pill({ icon, value, label, tone, warn, tip }: { icon: ReactNode; value: ReactNode; label: string; tone?: string; warn?: boolean; tip?: string }) {
  const reduce = useReduce(); const prev = useRef<number>(typeof value === 'number' ? value : 0); const [delta, setDelta] = useState(0); const [k, setK] = useState(0);
  useEffect(() => { if (typeof value === 'number') { if (value > prev.current) { setDelta(value - prev.current); setK(n => n + 1); setTimeout(() => setDelta(0), 700); } prev.current = value; } }, [value]);
  return (
    <Tooltip text={tip}>
      <div className="pill" aria-label={`${label}: ${typeof value === 'number' ? value : ''}`} style={{ color: tone }}>
        <motion.span key={k} animate={k && !reduce ? { scale: [1, 1.2, 1] } : {}} transition={{ duration: .3 }} style={{ display: 'inline-flex', animation: warn && !reduce ? 'bm-flame 900ms ease-in-out infinite' : undefined }}>{icon}</motion.span>
        <span className="h4 num" style={{ overflow: 'hidden', display: 'inline-block', height: 24, color: 'var(--bm-ink-900)' }}>
          <AnimatePresence mode="popLayout" initial={false}><motion.span key={String(value)} initial={reduce ? false : { y: 24 }} animate={{ y: 0 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: .3 }} style={{ display: 'inline-block' }}>{value}</motion.span></AnimatePresence>
        </span>
        <AnimatePresence>{delta > 0 && <motion.span initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -22 }} exit={{ opacity: 0 }} transition={{ duration: .7 }} className="float-plus">+{delta}</motion.span>}</AnimatePresence>
      </div>
    </Tooltip>
  );
}

/* ---------- Progress (C6, F5.2) ---------- */
export function Progress({ value, gold, steps, label = 'Progress' }: { value: number; gold?: boolean; steps?: number; label?: string }) {
  const reduce = useReduce(); const [k, setK] = useState(0); const prev = useRef(value);
  useEffect(() => { if (value > prev.current) setK(n => n + 1); prev.current = value; }, [value]);
  return (
    <div className={cx('progress', gold && 'gold')} role="progressbar" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className="fill" initial={false} animate={{ scaleX: Math.max(value, 0.001) }} transition={reduce ? { duration: .16 } : spring.gentle}>
        {k > 0 && !reduce && <span key={k} className="shine" style={{ animation: 'bm-shine 450ms ease-out forwards' }} />}
      </motion.div>
    </div>
  );
}

/* ---------- Modal / Sheet (C10) ---------- */
export function Modal({ open, onClose, children, critical, title }: { open: boolean; onClose: () => void; children: ReactNode; critical?: boolean; title: string }) {
  const ref = useRef<HTMLDivElement>(null); const mobile = typeof matchMedia !== 'undefined' && matchMedia('(max-width:767px)').matches;
  useEffect(() => {
    if (!open) return; const prev = document.activeElement as HTMLElement | null; const first = ref.current?.querySelector<HTMLElement>('button,[href],input'); first?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !critical) onClose();
      if (e.key === 'Tab' && ref.current) { const f = [...ref.current.querySelectorAll<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => !x.hasAttribute('disabled')); if (!f.length) return; const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener('keydown', key); return () => { document.removeEventListener('keydown', key); prev?.focus(); };
  }, [open, critical, onClose]);
  return <AnimatePresence>{open && (
    <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} onMouseDown={e => { if (e.target === e.currentTarget && !critical) onClose(); }}>
      <motion.div ref={ref} className="modal" role="dialog" aria-modal="true" aria-label={title} {...(mobile ? sheetUp : modalPop)}>{children}</motion.div>
    </motion.div>)}</AnimatePresence>;
}

/* ---------- Toasts (C11) ---------- */
const toastIcon = { success: 'check', error: 'x', info: 'info', warning: 'alert', reward: 'sparkle' } as const;
export function Toasts() {
  const toasts = useStore(s => s.toasts), dismiss = useStore(s => s.dismissToast);
  return <div className="toasts" aria-live="polite">
    <AnimatePresence initial={false}>{toasts.map(t => (
      <motion.div key={t.id} layout className={cx('toast', t.kind)} role={t.kind === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: .24, ease: ease.enter as any }}
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.6} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 120) dismiss(t.id); }}>
        <span className="ico"><Icon name={toastIcon[t.kind]} size={20} /></span><span>{t.text}</span>
      </motion.div>))}</AnimatePresence></div>;
}

/* ---------- Tooltip (C18) ---------- */
let lastTip = 0;
export function Tooltip({ text, children }: { text?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false); const timer = useRef<number>();
  if (!text) return <>{children}</>;
  const show = () => { const d = Date.now() - lastTip < 300 ? 0 : 400; timer.current = window.setTimeout(() => setOpen(true), d); };
  const hide = () => { clearTimeout(timer.current); if (open) lastTip = Date.now(); setOpen(false); };
  return <span style={{ position: 'relative', display: 'inline-flex' }} onMouseEnter={show} onMouseLeave={hide} onFocus={() => setOpen(true)} onBlur={hide}>
    {children}<AnimatePresence>{open && <motion.span role="tooltip" className="tip" style={{ top: '100%', left: '50%', x: '-50%', marginTop: 8 }} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .14 }}>{text}</motion.span>}</AnimatePresence></span>;
}

/* ---------- Switch / Segmented (F5.9, F5.21, F5.26) ---------- */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const [moving, setMoving] = useState(false);
  return <button role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => { setMoving(true); onChange(!checked); setTimeout(() => setMoving(false), 200); }}>
    <motion.span className="thumb" animate={{ x: checked ? 22 : 0, scaleX: moving ? 1.12 : 1 }} transition={spring.gentle} />
  </button>;
}
export function Segmented<T extends string>({ value, onChange, options, id }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; id: string }) {
  return <div className="seg" role="group">{options.map(o => (
    <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
      {value === o.value && <motion.span layoutId={`seg-${id}`} className="thumb" transition={spring.snappy} />}<span style={{ position: 'relative' }}>{o.label}</span>
    </button>))}</div>;
}

/* ---------- Typewriter (F5.12) ---------- */
export function Typewriter({ text, per = 20, cap = 900, cursor = true, onDone }: { text: string; per?: number; cap?: number; cursor?: boolean; onDone?: () => void }) {
  const reduce = useReduce(); const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => { if (reduce) { setN(text.length); onDone?.(); return; } setN(0); const step = Math.min(per, cap / Math.max(1, text.length)); let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= text.length) { clearInterval(id); onDone?.(); } }, step); return () => clearInterval(id); }, [text, reduce]);
  return <span aria-label={text}><span aria-hidden>{text.slice(0, n)}</span>{cursor && n < text.length && <span className="cursor" aria-hidden />}</span>;
}

/* ---------- Skeleton (C17) ---------- */
export const Skeleton = ({ w = '100%', h = 16, r = 12, circle }: { w?: number | string; h?: number; r?: number; circle?: boolean }) => <div className="skel" style={{ width: w, height: h, borderRadius: circle ? '50%' : r }} aria-hidden />;

/* ---------- Ring (F5.13) ---------- */
export function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return <div style={{ position: 'relative', width: size, height: size }} role="img" aria-label={`${label ?? 'Accuracy'} ${Math.round(value * 100)} percent`}>
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={10} />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FFC93C" strokeWidth={10} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value) }} transition={{ duration: 1, ease: ease.enter as any }} /></svg>
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }} className="h3 num"><CountUp to={Math.round(value * 100)} suffix="%" ms={1000} /></div></div>;
}

/* ---------- Confetti (F5.8): canvas, 60 pieces, 2.5s, skipped under reduced motion ---------- */
export function Confetti({ run, origin }: { run: boolean; origin?: { x: number; y: number } }) {
  const ref = useRef<HTMLCanvasElement>(null); const reduce = useReduce();
  useEffect(() => {
    if (!run || reduce) return; const cv = ref.current!; const ctx = cv.getContext('2d')!; const dpr = devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const cols = ['#5B4CFF', '#FFC93C', '#8B7CFF', '#FF8FB1', '#22C55E', '#3B82F6'];
    const ox = origin?.x ?? innerWidth / 2, oy = origin?.y ?? innerHeight * .35;
    const ps = Array.from({ length: 60 }, () => ({ x: ox, y: oy, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 2, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now(); let raf = 0;
    const tick = (now: number) => { const t = now - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) { p.vy += .22; p.vx *= .995; p.x += p.vx; p.y += p.vy; p.rot += p.vr; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (2500 - t) / 700)); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      if (t < 2500) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, innerWidth, innerHeight); };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, innerWidth, innerHeight); };
  }, [run, reduce]);
  return <canvas ref={ref} aria-hidden style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 120 }} />;
}

/* ---------- Ambient layers ---------- */
export function Blobs() { return <div className="ambient" aria-hidden><div className="blob a" /><div className="blob b" /></div>; }
export function StarField() {
  const stars = useRef(Array.from({ length: 40 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, d: Math.random() * 4, p: 2 + Math.random() * 3 }))).current;
  return <div className="starfield ambient" aria-hidden data-dark-only>{stars.map((s, i) => <i key={i} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, width: 2, height: 2, borderRadius: '50%', background: '#fff', animation: `bm-twinkle ${s.p}s ${s.d}s infinite` }} />)}</div>;
}
export function LightRays() { return <div className="rays ambient" aria-hidden><div style={{ position: 'absolute', left: '50%', top: '50%', width: 1600, height: 1600, margin: -800, background: 'repeating-conic-gradient(from 0deg, rgba(255,255,255,.06) 0 6deg, transparent 6deg 45deg)', animation: 'bm-rays 60s linear infinite' }} /></div>; }
export function EmptyState({ art, title, body, cta, to, onClick }: { art: ReactNode; title: string; body: string; cta: string; to?: string; onClick?: () => void }) {
  return <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '48px 16px' }}><div>{art}</div><h3 className="h3">{title}</h3><p className="muted" style={{ maxWidth: 420 }}>{body}</p><Button to={to} onClick={onClick}>{cta}</Button></div>;
}
export const useCallbackRef = useCallback;
