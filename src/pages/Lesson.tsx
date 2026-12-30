import { MPath } from '../motion/motion';
import { AnimatePresence, motion, Reorder } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bo, teacherFor, TEACHERS, type BoState, type TeacherKind } from '../brand/Bo';
import { LogoLoader } from '../brand/Logo';
import { CodeBlock, ConsolePanel, type ConsoleLine } from '../components/Code';
import { Icon, Asset } from '../components/Icon';
import { Button, Modal, Progress, Typewriter } from '../components/ui';
import { buildNode, promptOf, type Step } from '../features/generator';
import { evaluate, hintFor, liveReqs, type Answer, type Verdict } from '../features/evaluate';
import { useStore } from '../features/store';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { stepSlide } from '../motion/variants';
import { Burst } from '../components/Celebrate';
import { BoostPill } from '../components/Momentum';

import { createContext, useContext } from 'react';
const BoCtx = createContext<{ state: BoState; kind: TeacherKind }>({ state: 'idle', kind: 'penguin' });
const good = ['Nice. You kept going.', 'That one is yours.', 'Clean work.', 'Good. Keep that rhythm.'];
const bad = ['Close. Read the note below.', 'Mistakes are how this works.', 'Look at the note, then go on.'];
const baseXp = { lesson: 10, bug: 15, project: 25, boss: 10 } as const;
const shuffled = (a: string[]) => { let r = [...a]; for (let k = 0; k < 5; k++) { r = [...a].sort(() => Math.random() - .5); if (r.join() !== a.join()) break; } return r; };

export default function Lesson() {
  const { nodeId } = useParams(); const nav = useNavigate(); const reduce = useReduce();
  const st = useStore(); const node = useMemo(() => st.path.flatMap(u => u.nodes).find(n => n.id === nodeId), [st.path, nodeId]);
  const kind = teacherFor(Math.max(0, st.path.findIndex(u => u.nodes.some(n => n.id === nodeId))));
  const [steps, setSteps] = useState<Step[] | null>(null); const [err, setErr] = useState(false); const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null); const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [hint, setHint] = useState(false); const [hintUsed, setHintUsed] = useState(false); const [xp, setXp] = useState(0);
  const [firstTry, setFirstTry] = useState(0); const [graded, setGraded] = useState(0); const [attempts, setAttempts] = useState(0);
  const [bo, setBo] = useState<BoState>('idle'); const [say, setSay] = useState<string | null>(null); const [leave, setLeave] = useState(false);
  const [why, setWhy] = useState(false); const [combo, setCombo] = useState(0); const [lock, setLock] = useState(false); const [done, setDone] = useState(0); const spent = useRef(false); const t0 = useRef(Date.now()); const sayT = useRef<number>();

  useEffect(() => {
    if (!node) return; if (!spent.current) { if (!st.spendEnergy()) { st.toast('warning', 'Out of energy. It refills over time.'); nav('/learn', { replace: true }); return; } spent.current = true; }
    let alive = true; buildNode(st.topic, node, st.profile, st.seen).then(s => alive && setSteps(s)).catch(() => alive && setErr(true)); return () => { alive = false; };
  }, [node?.id]);
  const reactSay = (text: string) => { if (!st.speech) return; setSay(text); clearTimeout(sayT.current); sayT.current = window.setTimeout(() => setSay(null), 2800); };
  const step = steps?.[i]; const total = steps?.length ?? 1;
  useEffect(() => { setAnswer(step?.type === 'reorder' ? shuffled(step.lines) : null); setVerdict(null); setWhy(false); setHint(false); setHintUsed(false); setAttempts(0); setBo('idle'); }, [i, steps]);
  if (!node) return <div className="auth-wrap"><p>That node is not on your path. <Button to="/learn">Back to Learn</Button></p></div>;

  const gradable = step && step.type !== 'concept'; const canCheck = !gradable || (step.type === 'reorder' ? true : step.type === 'write' || step.type === 'project' ? String(answer ?? '').trim().length > 0 : answer !== null);
  const check = () => {
    if (!step || lock) return; setLock(true); setTimeout(() => setLock(false), 300);
    if (!gradable) { next(); return; }
    setBo('thinking'); const v = evaluate(step, answer);
    setTimeout(() => {
      setVerdict(v); setAttempts(a => a + 1); st.markSeen(promptOf(step));
      if (attempts === 0) setGraded(g => g + 1);
      if (v.ok) { setCombo(c => attempts === 0 ? c + 1 : 0); if (attempts === 0) setFirstTry(f => f + 1); const bonus = attempts === 0 && (combo + 1) % 5 === 0 ? 3 : 0; if (bonus) st.toast('reward', `${combo + 1} in a row: +${bonus} bonus XP`); const gain = (hintUsed ? 1 : 2) + bonus; setXp(x => x + gain); st.addCorrect(); setBo(firstTry + 1 === graded + 1 && i === total - 1 ? 'proud' : 'happy'); reactSay(good[Math.floor(Math.random() * good.length)]); navigator.vibrate?.(20); }
      else { setCombo(0); setBo('oops'); reactSay(bad[Math.floor(Math.random() * bad.length)]); navigator.vibrate?.([30, 40, 30]); if (attempts === 0) st.addMistake({ id: `${node.id}:${promptOf(step)}`, step, given: JSON.stringify(answer), at: Date.now() }); }
    }, reduce ? 0 : 400);
  };
  const retry = () => { setVerdict(null); setAnswer(step?.type === 'reorder' ? shuffled(step.lines) : null); setBo('idle'); };
  const next = () => {
    setDone(d => d + 1);
    if (i + 1 < total) { setI(i + 1); return; }
    const acc = graded ? firstTry / graded : 1; const res = st.completeNode(node.id, acc, xp + baseXp[node.type] + 5 * (acc >= 1 ? 3 : acc >= .8 ? 2 : 1));
    nav('/results', { replace: true, state: { nodeId: node.id, title: node.title, accuracy: acc, xp: res.xp, boosted: res.boosted, goalReached: res.goalReached, boostStarted: res.boostStarted, stars: res.stars, streakGrew: res.streakGrew, streak: useStore.getState().streak.count, ms: Date.now() - t0.current } });
  };

  const showFeedback = !!verdict;
  return <div className="lesson" role="main" aria-label={`Lesson: ${node.title}`}>
    <div className="lesson-top">
      <button className="btn-icon" aria-label="Close lesson" onClick={() => setLeave(true)}><Icon name="x" /></button>
      <div style={{ flex: 1 }}><Progress value={steps ? (done + (verdict?.ok ? .999 : 0)) / total : 0} label="Lesson progress" /></div>
      <BoostPill />
    </div>
    <div className="lesson-stage"><div className="lesson-inner">
      {err && <div className="stack" style={{ alignItems: 'center', textAlign: 'center', paddingTop: 64 }}><Bo state="oops" kind={kind} size={120} /><h1 className="h2">We could not build this lesson yet.</h1><p className="muted">Try another topic or try again in a moment.</p><div className="row"><Button onClick={() => { setErr(false); buildNode(st.topic, node, st.profile, st.seen).then(setSteps).catch(() => setErr(true)); }}>Try again</Button><Button variant="secondary" to="/onboarding">Pick another topic</Button></div></div>}
      {!steps && !err && <LogoLoader />}
      <AnimatePresence mode="wait" initial={false}>{step && <motion.div key={i} {...(reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: .16 } } : { ...stepSlide, exit: { x: -48, opacity: 0, transition: { duration: .16 } } })} className="stack" style={{ gap: 20 }}>
        <BoCtx.Provider value={{ state: bo, kind }}><StepView step={step} answer={answer} setAnswer={a => { setAnswer(a); setBo('listening'); }} verdict={verdict} locked={showFeedback} /></BoCtx.Provider>
        <div>{gradable && !showFeedback && <HintBox hint={hint} used={hintUsed} text={hintFor(step)} onOpen={() => { setHint(true); setHintUsed(true); }} />}</div>
      </motion.div>}</AnimatePresence>
    </div></div>
    <div className={'lesson-bar' + (verdict ? (verdict.ok ? ' ok' : ' bad') : '')} aria-live={verdict && !verdict.ok ? 'assertive' : 'polite'}>
      <AnimatePresence>{verdict && <motion.div key="fb" className={'feedback ' + (verdict.ok ? 'ok' : 'bad')} style={{ maxWidth: 720, margin: '0 auto 12px' }} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={spring.sheet}>
        <div className="row" style={{ alignItems: 'flex-start', position: 'relative' }}>
          {verdict.ok && combo >= 3 && <motion.span className="combo" initial={{ scale: 0, rotate: -12 }} animate={{ scale: [0, 1.3, 1], rotate: [-12, 6, 0] }} transition={{ duration: .5 }}>{combo} in a row!<Burst count={12} radius={60} size={7} /></motion.span>}
          <motion.span style={{ position: 'relative', display: 'inline-flex', flex: 'none' }} initial={{ scale: 0, rotate: -45 }} animate={{ scale: [0, 1.4, 1], rotate: 0 }} transition={{ duration: .45 }}><Icon name={verdict.ok ? 'check' : 'x'} style={{ color: verdict.ok ? 'var(--bm-success-500)' : 'var(--bm-danger-500)' }} stroke={3} />{verdict.ok && <Burst count={10} radius={46} size={7} colors={['#2BD46B', '#FFC93C', '#7DF0A6']} />}</motion.span>
          <div style={{ flex: 1 }}><div className="row" style={{ justifyContent: 'space-between' }}><b className="h4" style={{ color: verdict.ok ? 'var(--bm-success-500)' : 'var(--bm-danger-500)' }}>{verdict.ok ? 'Correct!' : 'Not yet'}{verdict.ok && <span className="num" style={{ marginLeft: 10, color: 'var(--bm-ink-700)', fontSize: 15 }}>+{hintUsed ? 1 : 2} XP</span>}</b>
            {verdict.ok && <button className="btn btn-secondary" style={{ height: 32, padding: '0 14px', fontSize: 14 }} aria-expanded={why} onClick={() => setWhy(w => !w)}>Why?</button>}</div>{!verdict.ok && <span className="sr-only"> Incorrect.</span>}
          <motion.div initial={false} animate={{ height: !verdict.ok || why ? 'auto' : 0, opacity: !verdict.ok || why ? 1 : 0 }} transition={spring.settle} style={{ overflow: 'hidden' }}><p style={{ color: 'var(--bm-ink-700)', marginTop: 4 }}>{verdict.why}</p></motion.div></div></div></motion.div>}</AnimatePresence>
      <div className="inner">
        {steps?.[i] && <span className="body-s muted num">Step {i + 1} of {total}</span>}
        <div className="row" style={{ marginLeft: 'auto' }}>
          {verdict && !verdict.ok && <Button variant="secondary" onClick={retry}>Try again</Button>}
          {!verdict ? <Button disabled={!canCheck || !step} onClick={check} loading={bo === 'thinking'}>{gradable ? 'Check' : 'Continue'}</Button> : <Button variant={verdict.ok ? 'primary' : 'primary'} onClick={next}>{i + 1 === total ? 'Finish' : 'Continue'}</Button>}
        </div></div></div>
    <Modal open={leave} onClose={() => setLeave(false)} title="Leave this lesson?"><h2 className="h3">Leave this lesson?</h2><p className="muted" style={{ margin: '8px 0 20px' }}>Your progress in this step is kept.</p><div className="row" style={{ justifyContent: 'flex-end' }}><Button variant="secondary" onClick={() => nav('/learn')}>Leave</Button><Button onClick={() => setLeave(false)}>Keep going</Button></div></Modal>
  </div>;
}

function HintBox({ hint, used, text, onOpen }: { hint: boolean; used: boolean; text: string; onOpen: () => void }) {
  return <div>
    <button className="btn btn-ghost" style={{ height: 40 }} onClick={onOpen} disabled={hint} aria-expanded={hint}><Icon name="bulb" size={20} /> Hint<span className="body-s muted" style={{ marginLeft: 6, position: 'relative' }}><span style={{ textDecoration: used ? 'line-through' : undefined }}>2 XP</span>{used && <> <b>1 XP</b><motion.span initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -18 }} transition={{ duration: .7 }} style={{ position: 'absolute', right: -8, top: -8, color: 'var(--bm-danger-500)', fontWeight: 700 }}>-50%</motion.span></>}</span></button>
    <motion.div initial={false} animate={{ height: hint ? 'auto' : 0, opacity: hint ? 1 : 0 }} transition={spring.settle} style={{ overflow: 'hidden' }}><div className="card" style={{ background: 'var(--bm-info-100)', borderColor: 'transparent', marginTop: 8, padding: 16 }}>{text}</div></motion.div></div>;
}

/* ---------- Step views ---------- */
function Prompt({ children }: { children: React.ReactNode }) { const bo = useContext(BoCtx); return <div className="promptrow"><Bo state={bo.state} kind={bo.kind} size={96} /><motion.h1 className="bubble" style={{ flex: 1 }} initial={{ opacity: 0, scale: .92, x: -8 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={spring.bouncy}>{children}</motion.h1></div>; }
export function StepView({ step, answer, setAnswer, verdict, locked }: { step: Step; answer: Answer; setAnswer: (a: Answer) => void; verdict: Verdict | null; locked: boolean }) {
  const reduce = useReduce();
  switch (step.type) {
    case 'concept': return <div className="stack"><p className="caption">New idea</p><Prompt><Typewriter text={step.title} /></Prompt><motion.p className="body-l" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : .9 }}>{step.body}</motion.p>{step.code && <CodeBlock code={step.code} lang={step.lang} />}</div>;
    case 'choice': case 'predict': {
      const ok = verdict?.ok; const sel = answer as number | null;
      return <div className="stack"><Prompt>{step.prompt}</Prompt>
        {step.type === 'predict' && <><CodeBlock code={step.code} /><ConsolePanel key={String(verdict?.ok)} lines={verdict ? [{ text: step.options[step.answer] }] : [{ text: '?' }]} status={verdict ? (ok ? 'ok' : 'err') : 'idle'} flip={!!verdict} /></>}
        <div className="stack" style={{ gap: 12 }} role="radiogroup" aria-label="Answers">{step.options.map((o, k) => {
          const cls = locked ? (k === sel ? (ok ? 'correct' : 'wrong') : (!ok && k === step.answer ? 'reveal' : '')) : sel === k ? 'selected' : '';
          return <motion.button key={k} role="radio" aria-checked={sel === k} className={'answer ' + cls} disabled={locked} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + k * .05 }} whileTap={{ scale: .99 }} onClick={() => setAnswer(k)}>
            <span className="letter">{String.fromCharCode(65 + k)}</span><span style={{ flex: 1 }}>{o}</span>
            {locked && k === sel && <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><MPath d={ok ? 'M20 6 9 17l-5-5' : 'M18 6 6 18M6 6l12 12'} fill="none" stroke={ok ? 'var(--bm-success-500)' : 'var(--bm-danger-500)'} strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .3 }} /></svg>}</motion.button>; })}</div></div>;
    }
    case 'reorder': {
      const lines = (answer as string[]) ?? step.lines; const ok = verdict?.ok;
      return <div className="stack"><Prompt>{step.prompt}</Prompt><p className="muted">Drag the lines into order.</p>
        <Reorder.Group axis="y" values={lines} onReorder={a => !locked && setAnswer(a)} style={{ padding: 0, margin: 0 }}>{lines.map((l, k) => (
          <Reorder.Item key={l} value={l} className={'reorder-line' + (ok ? ' ok' : '')} dragListener={!locked} whileDrag={{ scale: 1.03, rotate: .5, boxShadow: 'var(--bm-shadow-3)', zIndex: 5 }} transition={spring.snappy} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: k * .05, ...spring.bouncy } }} style={{ position: 'relative' }}>
            <span className="grip" aria-hidden><Icon name="grip" size={18} /></span><span style={{ flex: 1 }}>{l}</span>
            {!locked && <span className="row" style={{ gap: 0 }}><button className="btn-icon" style={{ width: 32, height: 32 }} aria-label={`Move line ${k + 1} up`} disabled={k === 0} onClick={() => { const a = [...lines]; [a[k - 1], a[k]] = [a[k], a[k - 1]]; setAnswer(a); }}><Icon name="chevron" size={16} style={{ transform: 'rotate(180deg)' }} /></button><button className="btn-icon" style={{ width: 32, height: 32 }} aria-label={`Move line ${k + 1} down`} disabled={k === lines.length - 1} onClick={() => { const a = [...lines]; [a[k + 1], a[k]] = [a[k], a[k + 1]]; setAnswer(a); }}><Icon name="chevron" size={16} /></button></span>}
          </Reorder.Item>))}</Reorder.Group></div>;
    }
    case 'fill': {
      const picked = answer as string | null;
      return <div className="stack"><Prompt>{step.prompt}</Prompt>
        <p className="body-l" style={{ lineHeight: '44px' }}>{step.before} <button className={'gap ' + (picked ? '' : 'empty') + (locked ? (verdict?.ok ? ' ok' : '') : '')} onClick={() => !locked && setAnswer(null)} aria-label={picked ? `Gap filled with ${picked}. Tap to clear.` : 'Empty gap'} style={{ background: 'transparent', color: 'var(--bm-ink-900)', borderStyle: picked ? 'solid' : 'dashed', borderColor: locked ? (verdict?.ok ? 'var(--bm-success-500)' : 'var(--bm-danger-500)') : picked ? 'var(--bm-primary-500)' : undefined }}>{picked ?? ''}</button> {step.after}</p>
        <div className="row" style={{ flexWrap: 'wrap' }}>{step.tokens.map((t, k) => <motion.button key={t} className="token" disabled={locked || picked === t} initial={{ opacity: 0, scale: .8 }} animate={{ opacity: picked === t ? .35 : 1, scale: 1 }} transition={{ delay: k * .05, ...spring.bouncy }} whileTap={{ scale: .94 }} onClick={() => setAnswer(t)}>{t}</motion.button>)}</div></div>;
    }
    case 'bug': {
      const sel = answer as number | null; const wrongShown = locked && !verdict?.ok;
      return <div className="stack"><Prompt>{step.prompt}</Prompt><div className="codeblock" style={{ padding: '0 12px 12px' }}><div className="bar" aria-hidden><i /><i /><i /><span>code</span></div>
        {step.lines.map((l, k) => <button key={k} className={'bugline' + (wrongShown && k === step.bug ? ' broken' : '') + (sel === k ? ' sel' : '')} disabled={locked} onClick={() => setAnswer(k)} aria-pressed={sel === k}>
          {sel === k && <motion.span layoutId="bugsel" style={{ position: 'absolute', inset: 0, background: 'rgba(255,201,60,.22)', borderRadius: 8, borderLeft: '3px solid #FFC93C' }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={spring.snappy} />}
          <span style={{ position: 'relative' }}><span className="ln" aria-hidden>{k + 1}</span>{l}</span></button>)}</div></div>;
    }
    case 'write': return <WriteStep step={step} answer={answer} setAnswer={setAnswer} locked={locked} verdict={verdict} />;
    case 'project': return <ProjectStep step={step} answer={answer} setAnswer={setAnswer} locked={locked} verdict={verdict} />;
  }
}

function Editor({ value, onChange, locked, starter }: { value: string; onChange: (v: string) => void; locked: boolean; starter: string }) {
  const ref = useRef<HTMLTextAreaElement>(null); useEffect(() => { if (!value) onChange(starter); }, []);
  const ins = (t: string) => { const el = ref.current!; const a = el.selectionStart, b = el.selectionEnd; onChange(value.slice(0, a) + t + value.slice(b)); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + t.length, a + t.length); }); };
  return <div className="stack" style={{ gap: 8 }}><textarea ref={ref} className="editor" aria-label="Code editor" spellCheck={false} value={value} disabled={locked} onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); ins('  '); } }} />
    <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{['(', ')', '"', ':', '=', '  '].map(c => <motion.button key={c} className="chip" style={{ fontFamily: 'var(--bm-font-code)' }} whileTap={{ scale: .88 }} transition={spring.bouncy} onClick={() => ins(c)} aria-label={`Insert ${c.trim() || 'indent'}`}>{c.trim() || 'tab'}</motion.button>)}</div></div>;
}
function WriteStep({ step, answer, setAnswer, locked, verdict }: any) {
  const [out, setOut] = useState<ConsoleLine[]>([]); const [run, setRun] = useState(false);
  const exec = () => { setRun(true); setTimeout(() => { setRun(false); setOut([{ text: 'Checked locally against your rules.' }, { kind: 'warn', text: 'The sandbox runner is not connected, so code is not executed.' }]); }, 500); };
  return <div className="stack"><Prompt>{step.prompt}</Prompt><Editor value={String(answer ?? '')} onChange={setAnswer} locked={locked} starter={step.starter} /><ConsolePanel lines={out} running={run} onRun={exec} onClear={() => setOut([])} status={verdict ? (verdict.ok ? 'ok' : 'err') : 'idle'} placeholder="Run your code to see output here." /></div>;
}
function ProjectStep({ step, answer, setAnswer, locked, verdict }: any) {
  const live = liveReqs(step, String(answer ?? '')); const showFinal = verdict?.reqs as boolean[] | undefined;
  return <div className="stack"><Prompt>{step.prompt}</Prompt>
    <div className="card" style={{ padding: 12 }} aria-label="Requirements">{step.requirements.map((r: any, k: number) => { const on = showFinal ? showFinal[k] : live[k]; return <motion.div key={k} className={'req' + (on ? ' on' : '')} animate={on ? { backgroundColor: ['rgba(34,197,94,0)', 'rgba(34,197,94,.18)', 'rgba(34,197,94,0)'] } : {}} transition={{ duration: .4 }}><span className="box" aria-hidden>{on && <svg width="14" height="14" viewBox="0 0 24 24"><MPath d="M20 6 9 17l-5-5" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .3 }} /></svg>}</span><span>{r.text}</span><span className="sr-only">{on ? 'done' : 'not done'}</span></motion.div>; })}</div>
    <Editor value={String(answer ?? '')} onChange={setAnswer} locked={locked} starter={step.starter} /></div>;
}
