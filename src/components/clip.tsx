// What every feed clip shares: the clock, captions, the voice, likes and the tap gestures.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { cx } from '../lib/util';

export const WORD = 270;
export const words = (t: string) => t.split(/\s+/).filter(Boolean);

/** Elapsed time of the clip. Runs while playing, survives pauses, restarts via `reset`. */
export function usePlayer(playing: boolean, skip: boolean) {
  const [t, setT] = useState(0); const acc = useRef(0);
  useEffect(() => {
    if (!playing || skip) return; let raf = 0, last = performance.now(), drawn = 0;
    const tick = (now: number) => { acc.current += now - last; last = now; if (now - drawn > 40) { drawn = now; setT(acc.current); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [playing, skip]);
  return { t: skip ? 1e9 : t, reset: () => { acc.current = 0; setT(0); } };
}

/** Word-by-word captions, three words at a time, the spoken word lit up. */
export function Captions({ text, t, big }: { text: string; t: number; big?: boolean }) {
  const reduce = useReduce(); const w = words(text); const i = Math.min(w.length - 1, Math.max(0, Math.floor(t / WORD))); const from = Math.floor(i / 3) * 3;
  if (reduce) return <p className={cx('vcap', big && 'big')}>{text}</p>;
  return <p className={cx('vcap', big && 'big')} aria-label={text}>{w.slice(from, from + 3).map((x, k) =>
    <motion.span aria-hidden key={from + k} className={from + k === i ? 'now' : ''} initial={{ scale: .4, opacity: 0, y: 14 }} animate={{ scale: from + k === i ? 1.12 : 1, opacity: from + k <= i ? 1 : .25, y: 0 }} transition={spring.snappy}>{x}</motion.span>)}</p>;
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window; // most Android web views have none
const speak = (text: string) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[{}()_;]/g, ' ')); u.lang = 'en-US'; u.rate = 1.05; speechSynthesis.speak(u); } catch { /* no voice on this device */ } };
const hush = () => { try { speechSynthesis.cancel(); } catch { /* ignore */ } };
/** Reads `text` aloud while this clip is on screen and the voice is on. */
export function useVoice(active: boolean, paused: boolean, text: string) {
  const sound = useStore(s => s.sound);
  useEffect(() => { if (!active) return; if (!sound || paused) { hush(); return; } speak(text); return hush; }, [active, sound, paused, text]);
}

export function Heart({ filled, size = 30 }: { filled: boolean; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M12 21s-8-5.2-9.6-10.4C1.3 7 3.6 3.6 7.1 3.6c2 0 3.7 1.1 4.9 2.8 1.2-1.7 2.9-2.8 4.9-2.8 3.5 0 5.8 3.4 4.7 7C20 15.8 12 21 12 21z" fill={filled ? '#FF4D6D' : 'rgba(255,255,255,.18)'} stroke={filled ? '#FF4D6D' : '#fff'} strokeWidth={2} strokeLinejoin="round" /></svg>;
}

interface FrameProps {
  id: string; type: string; active: boolean; paused: boolean; setPaused: (f: (p: boolean) => boolean) => void; onReplay: () => void;
  progress: number; meta: ReactNode; extra?: ReactNode; hint: boolean; tint: string; children: ReactNode;
}
/** The "video player": one tap pauses, a double tap drops a heart where you tapped. */
export function ClipFrame({ id, type, active, paused, setPaused, onReplay, progress, meta, extra, hint, tint, children }: FrameProps) {
  const liked = useStore(s => s.feed.liked.includes(id)); const sound = useStore(s => s.sound); const reduce = useReduce();
  const [hearts, setHearts] = useState<{ n: number; x: number; y: number; r: number }[]>([]); const [burst, setBurst] = useState(0);
  const lastTap = useRef(0); const tapTimer = useRef(0); const n = useRef(0);
  useEffect(() => () => clearTimeout(tapTimer.current), []);
  const buzz = () => { try { navigator.vibrate?.(18); } catch { /* not available */ } };
  const toggle = () => { const s = useStore.getState(); if (!liked) { setBurst(b => b + 1); buzz(); } s.toggleLike(id, type); };
  const tap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const now = Date.now();
    if (now - lastTap.current < 300) { // double tap (and every tap after it) likes
      clearTimeout(tapTimer.current);
      const box = e.currentTarget.getBoundingClientRect(); const key = ++n.current;
      setHearts(h => [...h.slice(-4), { n: key, x: e.clientX - box.left, y: e.clientY - box.top, r: Math.random() * 40 - 20 }]);
      buzz(); if (!useStore.getState().feed.liked.includes(id)) { useStore.getState().toggleLike(id, type); setBurst(b => b + 1); }
    } else tapTimer.current = window.setTimeout(() => setPaused(p => !p), 300);
    lastTap.current = now;
  };
  return <div className="vid" data-kind={type} style={{ '--tint': tint } as CSSProperties} onClick={tap}>
    <div className="vbg" aria-hidden>{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ animationPlayState: active && !paused ? 'running' : 'paused' }} />)}</div>
    {children}
    <div className="frail">
      <button className="like" aria-label={liked ? 'Remove like' : 'Like'} aria-pressed={liked} onClick={toggle}>
        <motion.span key={String(liked)} initial={reduce ? false : { scale: liked ? .2 : .7, rotate: liked ? -35 : 0 }} animate={{ scale: 1, rotate: 0 }} transition={spring.bouncy}><Heart filled={liked} size={38} /></motion.span>
        <small>{liked ? 'Liked' : 'Like'}</small>
        {burst > 0 && !reduce && <span className="minihearts" key={burst} aria-hidden>{[-42, -20, 0, 22, 40, -8].map((x, i) =>
          <motion.i key={i} initial={{ x: 0, y: 0, scale: .2, opacity: 1 }} animate={{ x, y: -70 - (i % 3) * 34, scale: [.2, 1, .7], opacity: [1, 1, 0] }} transition={{ duration: .9 + (i % 3) * .15, ease: 'easeOut' }}><Heart filled size={18} /></motion.i>)}</span>}
      </button>
      {extra}
      {canSpeak && <button aria-label={sound ? 'Turn the voice off' : 'Turn the voice on'} aria-pressed={sound} onClick={() => useStore.getState().set({ sound: !sound })}><b><Icon name={sound ? 'sound' : 'mute'} size={18} /></b><small>Voice</small></button>}
      <button aria-label="Play again" onClick={() => { setPaused(() => false); onReplay(); }}><b>↻</b><small>Replay</small></button>
    </div>
    <div className="fmeta">{meta}</div>
    {hearts.map(h => <motion.span key={h.n} className="fheart" aria-hidden style={{ left: h.x - 55, top: h.y - 55 }} initial={{ scale: 0, rotate: h.r, opacity: 1, y: 0 }} animate={{ scale: [0, 1.35, 1, 1], opacity: [1, 1, 1, 0], y: [0, 0, -10, -120] }} transition={{ duration: 1, times: [0, .25, .55, 1] }} onAnimationComplete={() => setHearts(x => x.filter(a => a.n !== h.n))}><Heart filled size={110} /></motion.span>)}
    <AnimatePresence>{paused && <motion.span className="vpause" aria-hidden initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: .85 }} exit={{ scale: .6, opacity: 0 }}><Icon name="play" size={34} /></motion.span>}</AnimatePresence>
    {active && hint && <motion.p className="fswipe" animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>Swipe up</motion.p>}
    <div className="vprog" role="progressbar" aria-label="Clip progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, progress) * 100)}><i style={{ transform: `scaleX(${Math.min(1, progress)})` }} /></div>
  </div>;
}

/** Fish from the sky. The highest honour a penguin can give. */
export function FishRain({ count = 16 }: { count?: number }) {
  const reduce = useReduce(); const [fish] = useState(() => Array.from({ length: count }, (_, i) => ({ x: (i * 97 % 100), d: Math.random() * .7, s: 22 + Math.random() * 20, r: Math.random() * 360, c: ['#79C0FF', '#FFC93C', '#FF7AB2', '#7EE787'][i % 4] })));
  if (reduce) return null;
  return <div className="rain" aria-hidden>{fish.map((f, i) => <motion.span key={i} style={{ left: `${f.x}%` }} initial={{ y: -60, rotate: f.r }} animate={{ y: '110vh', rotate: f.r + 320 }} transition={{ duration: 1.5 + f.d, delay: f.d, ease: 'easeIn' }}>
    <svg width={f.s} height={f.s * .6} viewBox="0 0 40 24"><path d="M2 12C10 0 24 0 30 12 24 24 10 24 2 12z" fill={f.c} /><path d="M28 12 40 3v18z" fill={f.c} /><circle cx="10" cy="10" r="2.5" fill="#0B1020" /></svg>
  </motion.span>)}</div>;
}
