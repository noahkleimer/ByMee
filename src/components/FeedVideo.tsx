// One exercise played like a short video: the teacher cracks a joke, asks, the code types itself,
// you answer, the teacher reacts and explains. Drawn live in the app, no video files.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Bo, teacherFor, TEACHERS } from '../brand/Bo';
import { Burst } from './Celebrate';
import { Captions, ClipFrame, FishRain, usePlayer, useVoice, words, WORD } from './clip';
import { highlight } from './Code';
import type { FeedCard } from '../features/feed';
import { NAGS, NO_LINES, NO_WORDS, opener, pick, TIP_OUTROS, YES_LINES, YES_WORDS } from '../features/feedHumor';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { cx, unitThemes } from '../lib/util';

const CHAR = 42;

/** Code window that types itself. */
function Screen({ code, chars, lang }: { code: string; chars: number; lang: string }) {
  const shown = code.slice(0, chars); const lines = shown.split('\n'); const total = code.split('\n').length; const typing = chars < code.length;
  return <div className="vscreen"><div className="bar" aria-hidden><i /><i /><i /><span>{lang}</span></div>
    <pre><code>{Array.from({ length: total }, (_, i) => <div key={i} className={typing && i === lines.length - 1 ? 'cur' : ''}><span className="ln" aria-hidden>{i + 1}</span>{highlight(lines[i] ?? '')}{typing && i === lines.length - 1 && <b className="caret" />}</div>)}</code></pre></div>;
}

export function FeedVideo({ card, active, first, onAnswered, onDone }: { card: FeedCard; active: boolean; first: boolean; onAnswered: (ok: boolean) => void; onDone: () => void }) {
  const s = card.step; const reduce = useReduce(); const kind = teacherFor(card.unit); const lang = card.id.split('-')[0];
  const [given, setGiven] = useState<number | null>(null); const [ok, setOk] = useState(false); const [gain, setGain] = useState(0);
  const [paused, setPaused] = useState(false); const [hideWhy, setHideWhy] = useState(false); const [seed, setSeed] = useState(Math.random);
  const clip = usePlayer(active && !paused, reduce); const reveal = usePlayer(active && !paused && given !== null, reduce);
  const done = useRef(false);
  const [a] = unitThemes[card.theme % 6];

  const concept = s.type === 'concept';
  const hook = s.type === 'concept' ? s.title : s.prompt;
  const code = s.type === 'predict' ? s.code : s.type === 'bug' ? s.lines.join('\n') : s.type === 'concept' ? s.code ?? '' : s.type === 'fill' ? `${s.before} ▢ ${s.after}` : '';
  const explain = s.type === 'concept' ? s.body : s.explain;
  const options = s.type === 'choice' || s.type === 'predict' ? s.options : s.type === 'fill' ? s.tokens : [];
  const right = s.type === 'choice' || s.type === 'predict' ? s.answer : s.type === 'fill' ? s.tokens.indexOf(s.answer) : s.type === 'bug' ? s.bug : -1;
  const joke = opener(kind, s.type, seed);
  const verdict = pick(ok ? YES_WORDS : NO_WORDS, seed); const reaction = pick(ok ? YES_LINES : NO_LINES, (seed * 7) % 1); const outro = pick(TIP_OUTROS, seed);

  // The script of the clip: joke, question, typing, your turn (tips: narration and a sign-off).
  const tHook = words(joke).length * WORD + 700;
  const tCode = tHook + words(hook).length * WORD + 500;
  const tAsk = tCode + (code ? Math.min(4200, code.length * CHAR) + 500 : 0);
  const tOutro = tAsk + words(explain).length * WORD + 600;
  const length = concept ? tOutro + words(outro).length * WORD + 1600 : tAsk + 1200;
  const t = clip.t; const asking = !concept && (t >= tAsk || given !== null); const intro = t < tCode && given === null;
  const r = reveal.t;

  // Tips loop like a video; a question starts over when you come back to it.
  useEffect(() => { if (concept && active && !reduce && t > length + 1500) { clip.reset(); setSeed(Math.random()); } }, [t > length + 1500]);
  useEffect(() => { if (!active) setPaused(false); else if (given === null) clip.reset(); }, [active]);
  // A right answer plays out the reaction and the explanation, then moves on by itself.
  const outroAt = 2600 + words(explain).length * 230;
  useEffect(() => { if (ok && given !== null && !reduce && !done.current && r > outroAt) { done.current = true; onDone(); } }, [r > outroAt]);
  useVoice(active, paused, given === null ? (concept ? `${joke} ${hook}. ${explain}` : `${joke} ${hook}`) : `${verdict} ${reaction} ${explain}`);

  const answer = (i: number) => {
    if (given !== null) return; const good = i === right;
    setGiven(i); setOk(good); setPaused(false); setGain(useStore.getState().feedAnswer(card.id, s.type, good).gain);
    try { navigator.vibrate?.(good ? 25 : [40, 40, 40]); } catch { /* not available */ }
    onAnswered(good);
  };
  const state = (i: number) => given === null ? '' : i === right ? 'right' : i === given ? 'wrong' : 'dim';
  const filled = s.type === 'fill' && given !== null ? code.replace('▢', s.tokens[given]) : code;
  const teacher = given !== null ? (ok ? 'celebrating' : 'oops') : intro ? 'happy' : asking ? 'thinking' : 'idle';
  const sheet = given !== null && !hideWhy && r > 900;
  // What the teacher says in the speech bubble next to them.
  const bubble = given !== null ? (r > 350 ? reaction : '') : concept ? (t > tOutro ? outro : '') : !reduce && t > tAsk + 7000 ? pick(NAGS, (seed + Math.floor((t - tAsk) / 7000) * .27) % 1) : '';
  const big = intro || (!code && !asking);

  return <ClipFrame id={card.id} type={s.type} active={active} paused={paused} setPaused={setPaused} onReplay={() => { clip.reset(); setSeed(Math.random()); }}
    progress={t / length} tint={a} hint={first || given !== null || concept}
    meta={<><b>{TEACHERS[kind].name}</b><span>Unit {card.unit + 1}: {card.unitTitle}</span></>}
    extra={!concept && <button aria-label={hideWhy ? 'Show the explanation' : 'Hide the explanation'} aria-expanded={sheet} disabled={given === null} onClick={() => setHideWhy(h => !h)}><b>?</b><small>Why</small></button>}>
    <motion.div className="vstage" data-sheet={sheet} animate={given !== null && !ok && !reduce ? { x: [0, -18, 16, -12, 8, 0] } : { x: 0 }} transition={{ duration: .5 }}>
      <div className="vteacher" data-big={big}>
        <motion.span className="who" animate={reduce ? {} : given !== null && !ok ? { rotate: [0, -25, 200, 360], y: [0, -30, -10, 0] } : given !== null ? { y: [0, -34, 0, -18, 0], rotate: [0, -10, 10, 0] } : active && !paused && (intro || concept) ? { y: [0, -9, 0], rotate: [-4, 4, -4] } : { y: 0, rotate: 0 }}
          transition={given !== null ? { duration: .9 } : { duration: .55, repeat: Infinity }}><Bo kind={kind} state={teacher} size={big ? 150 : 72} animated={active} /></motion.span>
        <AnimatePresence mode="wait">{bubble && <motion.p key={bubble} className="vbubble" initial={{ scale: .3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .6, opacity: 0 }} transition={spring.bouncy}>{bubble}</motion.p>}</AnimatePresence>
      </div>
      {given !== null ? <motion.p key="verdict" className={cx('vverdict', ok ? 'ok' : 'bad')} initial={{ scale: 0, rotate: -15 }} animate={{ scale: [0, 1.35, 1], rotate: [-15, 6, -3] }} transition={{ duration: .5 }}>{verdict}</motion.p>
        : intro ? <Captions key={t < tHook ? 'joke' : 'hook'} text={t < tHook ? joke : hook} t={t < tHook ? t : t - tHook} big />
          : concept ? <Captions text={explain} t={t - tAsk} />
            : <motion.h2 className="vhook" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>{hook}</motion.h2>}
      {code && !intro && s.type !== 'bug' && <motion.div initial={{ y: 60, opacity: 0, scale: .9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={spring.bouncy}><Screen code={filled} chars={given === null ? Math.floor((t - tCode) / CHAR) : filled.length} lang={lang} /></motion.div>}
      {s.type === 'bug' && !intro && <div className="vlines">{s.lines.map((l, i) => { const chars = Math.floor((t - tCode) / CHAR) - s.lines.slice(0, i).join('\n').length;
        return <motion.button key={i} className={cx('fopt', 'mono', 'line', state(i))} disabled={given !== null || !asking} onClick={() => answer(i)} whileTap={{ scale: .96 }} animate={given !== null && i === right ? { x: [0, -8, 8, -5, 5, 0] } : {}}><span aria-hidden>{i + 1}</span>{highlight(given !== null ? l : l.slice(0, Math.max(0, chars)))}</motion.button>; })}</div>}
      {given !== null && s.type === 'predict' && <motion.div className="vrun" initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ delay: .25 }}><span>Output</span><code>{s.options[right].slice(0, Math.max(0, Math.floor((r - 450) / 70)))}</code><b className="caret" /></motion.div>}
      {asking && s.type !== 'bug' && <div className={cx('vopts', options.every(o => o.length <= 14) && 'two')}>{options.map((o, i) =>
        <motion.button key={o} className={cx('fopt', s.type !== 'choice' && 'mono', state(i))} disabled={given !== null} onClick={() => answer(i)} whileTap={{ scale: .94 }}
          initial={reduce ? false : { x: i % 2 ? 260 : -260, opacity: 0 }} animate={given === i && i !== right ? { x: [0, -12, 12, -8, 8, 0], opacity: 1 } : { x: 0, opacity: 1, scale: given !== null && i === right ? [1, 1.08, 1] : 1 }} transition={{ ...spring.snappy, delay: given === null ? i * .12 : 0 }}>{o}</motion.button>)}</div>}
    </motion.div>
    <AnimatePresence>{sheet && <motion.div className={cx('fsheet', ok ? 'ok' : 'bad')} role="status" initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={spring.sheet}>
      <b>Here is why</b><p aria-label={explain}>{words(explain).map((w, i) => <span aria-hidden key={i} style={{ opacity: r > 900 + i * 110 ? 1 : .15 }}>{w} </span>)}</p></motion.div>}</AnimatePresence>
    {given !== null && ok && <><Burst count={24} radius={170} size={13} /><FishRain />{gain > 0 && <motion.span className="fxp" initial={{ y: 40, scale: .3, opacity: 0 }} animate={{ y: -110, scale: [.3, 1.4, 1], opacity: [0, 1, 0] }} transition={{ duration: 1.3 }}>+{gain} XP</motion.span>}</>}
  </ClipFrame>;
}
