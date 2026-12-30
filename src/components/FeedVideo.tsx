// One exercise played like a short video: the teacher talks in big captions, the code types itself,
// then you answer and the "video" runs the result. Drawn live in the app, no video files.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Bo, teacherFor, TEACHERS } from '../brand/Bo';
import { Burst } from './Celebrate';
import { highlight } from './Code';
import { Icon } from './Icon';
import type { FeedCard } from '../features/feed';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { cx, unitThemes } from '../lib/util';

const WORD = 240, CHAR = 30;
const words = (t: string) => t.split(/\s+/).filter(Boolean);

/** Elapsed time of the clip. Runs while playing, survives pauses, restarts via `reset`. */
function usePlayer(playing: boolean, skip: boolean) {
  const [t, setT] = useState(0); const acc = useRef(0);
  useEffect(() => {
    if (!playing || skip) return; let raf = 0, last = performance.now(), drawn = 0;
    const tick = (now: number) => { acc.current += now - last; last = now; if (now - drawn > 40) { drawn = now; setT(acc.current); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [playing, skip]);
  return { t: skip ? 1e9 : t, reset: () => { acc.current = 0; setT(0); } };
}

/** Word-by-word captions, three words at a time, the spoken word lit up. */
function Captions({ text, t, big }: { text: string; t: number; big?: boolean }) {
  const w = words(text); const i = Math.min(w.length - 1, Math.max(0, Math.floor(t / WORD))); const from = Math.floor(i / 3) * 3;
  return <p className={cx('vcap', big && 'big')} aria-label={text}>{w.slice(from, from + 3).map((x, k) =>
    <motion.span aria-hidden key={from + k} className={from + k === i ? 'now' : ''} initial={{ scale: .4, opacity: 0, y: 14 }} animate={{ scale: from + k === i ? 1.12 : 1, opacity: from + k <= i ? 1 : .25, y: 0 }} transition={spring.snappy}>{x}</motion.span>)}</p>;
}

/** Code window that types itself. */
function Screen({ code, chars, lang }: { code: string; chars: number; lang: string }) {
  const shown = code.slice(0, chars); const lines = shown.split('\n'); const total = code.split('\n').length; const typing = chars < code.length;
  return <div className="vscreen"><div className="bar" aria-hidden><i /><i /><i /><span>{lang}</span></div>
    <pre><code>{Array.from({ length: total }, (_, i) => <div key={i} className={typing && i === lines.length - 1 ? 'cur' : ''}><span className="ln" aria-hidden>{i + 1}</span>{highlight(lines[i] ?? '')}{typing && i === lines.length - 1 && <b className="caret" />}</div>)}</code></pre></div>;
}

export function Heart({ filled, size = 30 }: { filled: boolean; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M12 21s-8-5.2-9.6-10.4C1.3 7 3.6 3.6 7.1 3.6c2 0 3.7 1.1 4.9 2.8 1.2-1.7 2.9-2.8 4.9-2.8 3.5 0 5.8 3.4 4.7 7C20 15.8 12 21 12 21z" fill={filled ? '#FF4D6D' : 'rgba(255,255,255,.18)'} stroke={filled ? '#FF4D6D' : '#fff'} strokeWidth={2} strokeLinejoin="round" /></svg>;
}

const speak = (text: string) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[{}()_;]/g, ' ')); u.lang = 'en-US'; u.rate = 1.05; speechSynthesis.speak(u); } catch { /* no voice on this device */ } };
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window; // most Android web views have none
const hush = () => { try { speechSynthesis.cancel(); } catch { /* ignore */ } };

export function FeedVideo({ card, active, first, onAnswered }: { card: FeedCard; active: boolean; first: boolean; onAnswered: (ok: boolean, advance: boolean, after: number) => void }) {
  const s = card.step; const reduce = useReduce(); const kind = teacherFor(card.unit); const lang = card.id.split('-')[0];
  const [given, setGiven] = useState<number | null>(null); const [ok, setOk] = useState(false); const [gain, setGain] = useState(0);
  const [paused, setPaused] = useState(false); const [why, setWhy] = useState(false); const [pop, setPop] = useState(0);
  const lastTap = useRef(0); const tapTimer = useRef(0);
  const saved = useStore(x => x.feed.saved.includes(card.id)); const sound = useStore(x => x.sound);
  const { feedAnswer, toggleSave, set } = useStore.getState();
  const clip = usePlayer(active && !paused, reduce); const reveal = usePlayer(active && !paused && given !== null, reduce);
  const [a] = unitThemes[card.theme % 6];

  const concept = s.type === 'concept';
  const hook = s.type === 'concept' ? s.title : s.prompt;
  const code = s.type === 'predict' ? s.code : s.type === 'bug' ? s.lines.join('\n') : s.type === 'concept' ? s.code ?? '' : s.type === 'fill' ? `${s.before} ▢ ${s.after}` : '';
  const explain = s.type === 'concept' ? s.body : s.explain;
  const options = s.type === 'choice' || s.type === 'predict' ? s.options : s.type === 'fill' ? s.tokens : [];
  const right = s.type === 'choice' || s.type === 'predict' ? s.answer : s.type === 'fill' ? s.tokens.indexOf(s.answer) : s.type === 'bug' ? s.bug : -1;

  // Timeline: hook, then typing, then your turn (or, for tips, the narration).
  const tCode = words(hook).length * WORD + 500;
  const tAsk = tCode + (code ? Math.min(3600, code.length * CHAR) + 400 : 0);
  const length = concept ? tAsk + words(explain).length * WORD + 1600 : tAsk + 1200;
  const t = clip.t; const asking = !concept && (t >= tAsk || given !== null); const intro = t < tCode && given === null;

  // Tips loop like a clip; questions wait for you.
  useEffect(() => { if (concept && active && !reduce && t > length) clip.reset(); }, [t > length, active]);
  // Scrolling away restarts an unanswered clip.
  useEffect(() => { if (!active) { setPaused(false); if (given === null) clip.reset(); } }, [active]);
  useEffect(() => {
    if (!active || !sound || paused) { if (active) hush(); return; }
    speak(given === null ? (concept ? `${hook}. ${explain}` : hook) : `${ok ? 'Correct.' : 'Not quite.'} ${explain}`);
    return hush;
  }, [active, sound, paused, given]);

  const answer = (i: number) => {
    if (given !== null) return; const good = i === right;
    setGiven(i); setOk(good); setPaused(false); setGain(feedAnswer(card.id, s.type, good).gain);
    try { navigator.vibrate?.(good ? 25 : [40, 40, 40]); } catch { /* not available */ }
    onAnswered(good, good, Math.min(4200, 1600 + words(explain).length * 150));
  };
  const save = () => { if (!saved) setPop(p => p + 1); toggleSave(card.id); };
  const tap = (e: React.MouseEvent) => { // one tap pauses, two taps save
    if ((e.target as HTMLElement).closest('button')) return;
    const now = Date.now();
    if (now - lastTap.current < 280) { clearTimeout(tapTimer.current); setPop(p => p + 1); if (!saved) toggleSave(card.id); }
    else tapTimer.current = window.setTimeout(() => setPaused(p => !p), 280);
    lastTap.current = now;
  };
  const state = (i: number) => given === null ? '' : i === right ? 'right' : i === given ? 'wrong' : 'dim';
  const filled = s.type === 'fill' && given !== null ? code.replace('▢', s.tokens[given]) : code;
  const teacher = given !== null ? (ok ? 'celebrating' : 'oops') : intro ? 'happy' : asking ? 'thinking' : 'idle';

  return <div className="vid" data-kind={s.type} style={{ ['--tint' as any]: a }} onClick={tap}>
    <div className="vbg" aria-hidden>{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ animationPlayState: active && !paused ? 'running' : 'paused' }} />)}</div>
    <div className="vstage">
      <motion.div className="vteacher" layout={!reduce} transition={spring.gentle} data-big={intro || !code && !asking}>
        <motion.span animate={active && !paused && !reduce && (intro || concept) ? { y: [0, -9, 0], rotate: [-3, 3, -3] } : { y: 0, rotate: 0 }} transition={{ duration: .55, repeat: Infinity }}><Bo kind={kind} state={teacher} size={intro || !code && !asking ? 150 : 72} animated={active} /></motion.span>
      </motion.div>
      {given !== null ? <motion.p key="verdict" className={cx('vverdict', ok ? 'ok' : 'bad')} initial={{ scale: 0, rotate: -15 }} animate={{ scale: [0, 1.35, 1], rotate: 0 }} transition={{ duration: .5 }}>{ok ? 'Yes!' : 'Nope'}</motion.p>
        : intro ? <Captions text={hook} t={t} big />
          : concept ? <Captions text={explain} t={t - tAsk} />
            : <motion.h2 className="vhook" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>{hook}</motion.h2>}
      {code && !intro && s.type !== 'bug' && <motion.div initial={{ y: 60, opacity: 0, scale: .9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={spring.bouncy}><Screen code={filled} chars={given === null ? Math.floor((t - tCode) / CHAR) : filled.length} lang={lang} /></motion.div>}
      {s.type === 'bug' && !intro && <div className="vlines">{s.lines.map((l, i) => { const chars = Math.floor((t - tCode) / CHAR) - s.lines.slice(0, i).join('\n').length;
        return <motion.button key={i} className={cx('fopt', 'mono', 'line', state(i))} disabled={given !== null || !asking} onClick={() => answer(i)} whileTap={{ scale: .96 }} animate={given !== null && i === right ? { x: [0, -8, 8, -5, 5, 0] } : {}}><span aria-hidden>{i + 1}</span>{highlight(given !== null ? l : l.slice(0, Math.max(0, chars)))}</motion.button>; })}</div>}
      {given !== null && s.type === 'predict' && <motion.div className="vrun" initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ delay: .25 }}><span>Output</span><code>{s.options[right].slice(0, Math.floor((reveal.t - 450) / 70))}</code><b className="caret" /></motion.div>}
      {asking && s.type !== 'bug' && <div className={cx('vopts', options.every(o => o.length <= 14) && 'two')}>{options.map((o, i) =>
        <motion.button key={o} className={cx('fopt', s.type !== 'choice' && 'mono', state(i))} disabled={given !== null} onClick={() => answer(i)} whileTap={{ scale: .94 }}
          initial={reduce ? false : { x: i % 2 ? 260 : -260, opacity: 0 }} animate={given === i && i !== right ? { x: [0, -12, 12, -8, 8, 0], opacity: 1 } : { x: 0, opacity: 1, scale: given !== null && i === right ? [1, 1.08, 1] : 1 }} transition={{ ...spring.snappy, delay: given === null ? i * .08 : 0 }}>{o}</motion.button>)}</div>}
    </div>

    <div className="frail">
      <button aria-label={saved ? 'Remove from saved' : 'Save this card'} aria-pressed={saved} onClick={save}><motion.span key={String(saved)} initial={{ scale: .4 }} animate={{ scale: 1 }} transition={spring.bouncy}><Heart filled={saved} size={34} /></motion.span><small>Save</small></button>
      {!concept && <button aria-label="Explain" aria-expanded={why} disabled={given === null} onClick={() => setWhy(w => !w)}><b>?</b><small>Why</small></button>}
      {canSpeak && <button aria-label={sound ? 'Turn the voice off' : 'Turn the voice on'} aria-pressed={sound} onClick={() => set({ sound: !sound })}><b><Icon name={sound ? 'sound' : 'mute'} size={18} /></b><small>Voice</small></button>}
      <button aria-label="Play again" onClick={() => { setPaused(false); clip.reset(); }}><b>↻</b><small>Replay</small></button>
    </div>
    <div className="fmeta"><b>{TEACHERS[kind].name}</b><span>Unit {card.unit + 1}: {card.unitTitle}</span></div>
    <AnimatePresence>{given !== null && (why || !ok) && <motion.div className={cx('fsheet', ok ? 'ok' : 'bad')} role="status" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={spring.sheet}><b>{ok ? 'Correct' : 'Not quite'}</b><p>{explain}</p></motion.div>}</AnimatePresence>
    {given !== null && ok && <><Burst count={24} radius={170} size={13} />{gain > 0 && <motion.span className="fxp" initial={{ y: 40, scale: .3, opacity: 0 }} animate={{ y: -110, scale: [.3, 1.4, 1], opacity: [0, 1, 0] }} transition={{ duration: 1.3 }}>+{gain} XP</motion.span>}</>}
    {pop > 0 && <motion.span key={pop} className="fheart" aria-hidden initial={{ scale: 0, rotate: -20, opacity: 1 }} animate={{ scale: [0, 1.4, 1.1, 1.6], rotate: 0, opacity: [1, 1, 1, 0] }} transition={{ duration: .8 }}><Heart filled size={120} /></motion.span>}
    {paused && <motion.span className="vpause" aria-hidden initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: .85 }}>▶</motion.span>}
    {active && (first || given !== null || concept) && <motion.p className="fswipe" animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>Swipe up</motion.p>}
    <div className="vprog" role="progressbar" aria-label="Clip progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, t / length) * 100)}><i style={{ transform: `scaleX(${Math.min(1, t / length)})` }} /></div>
  </div>;
}
