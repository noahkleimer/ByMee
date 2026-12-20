import { MPath } from '../motion/motion';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lockup } from '../brand/Logo';
import { Bo } from '../brand/Bo';
import { Button, Blobs, CountOnView, Progress, Segmented, Typewriter } from '../components/ui';
import { Icon, Asset } from '../components/Icon';
import { useAmbientPause, useInViewOnce, useReduce } from '../motion/hooks';
import { cardRise, listParent, wordReveal } from '../motion/variants';
import { spring } from '../motion/motion';
import { useStore } from '../features/store';

const topics = ['Swift', 'print', 'let and var', 'Bug fixing', 'String interpolation', 'Mini projects'];
const sample = 'print("hello, you")';

function HeroCode() {
  const [k, setK] = useState(0); const reduce = useReduce();
  useEffect(() => { if (reduce) return; const id = setInterval(() => setK(n => n + 1), 8000); return () => clearInterval(id); }, [reduce]);
  return <div className="codewin" aria-label="Sample code window"><div className="bar"><i /><i /><i /></div>
    <pre style={{ margin: 0, padding: '0 20px 20px' }}><span className="cm"># a placeholder line</span>{'\n'}<span className="fn">print</span><span className="op">(</span><span className="st">"<Typewriter key={k} text="hello, you" cursor cap={1600} per={90} />"</span><span className="op">)</span></pre></div>;
}

function Demo({ kind }: { kind: 'lessons' | 'bugs' | 'projects' }) {
  const lines = kind === 'lessons' ? ['a = 1', 'b = 2', 'c = a + b'] : kind === 'bugs' ? ['x = 5', 'y = x +', 'show(y)'] : ['Add a name', 'Add a button', 'Test it'];
  const reduce = useReduce();
  return <div className="demo" aria-hidden><div className="stack" style={{ gap: 6 }}>
    {lines.map((l, i) => kind === 'lessons'
      ? <motion.div key={l} className="mono-line" animate={reduce ? {} : { y: [0, i === 0 ? 30 : i === 1 ? -28 : 0, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>{l}</motion.div>
      : kind === 'bugs'
        ? <motion.div key={l} className="mono-line" animate={reduce || i !== 1 ? {} : { backgroundColor: ['#fff', '#FFE4EA', '#FFF4D1', '#DCFCE7', '#fff'] }} transition={{ duration: 3, repeat: Infinity }}>{i === 1 ? <>y = x + <b>1</b></> : l}</motion.div>
        : <div key={l} className="mono-line row" style={{ gap: 8 }}><motion.span animate={reduce ? {} : { opacity: [0, 0, 1, 1, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * .5, times: [0, .1 + i * .2, .3 + i * .2, .9, 1] }} style={{ color: 'var(--bm-success-500)' }}><Icon name="check" size={14} stroke={3} /></motion.span>{l}</div>)}
  </div></div>;
}

function Calendar() {
  const [r, seen] = useInViewOnce<HTMLDivElement>(); const reduce = useReduce();
  const cells = useRef(Array.from({ length: 84 }, (_, i) => (i * 7919) % 11 > 3 ? ((i * 31) % 3) + 1 : 0)).current;
  return <div ref={r} className="cal" role="img" aria-label="A sample streak calendar with most days filled">
    {cells.map((l, i) => <motion.i key={i} className={l ? `l${l}` : ''} initial={reduce ? false : { scale: 0, opacity: 0 }} animate={seen ? { scale: 1, opacity: 1 } : {}} transition={{ delay: Math.min(i, 40) * .04, ...spring.bouncy }} />)}</div>;
}

export default function Landing() {
  const user = useStore(s => s.user); const [yearly, setYearly] = useState(true); const reduce = useReduce();
  const heroRef = useAmbientPause<HTMLElement>(); const { scrollY } = useScroll(); const hy = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -50]);
  const howRef = useRef<HTMLDivElement>(null); const { scrollYProgress } = useScroll({ target: howRef, offset: ['start 80%', 'end 60%'] });
  const [boWave, setBoWave] = useState<'waving' | 'idle'>('waving'); const lastWave = useRef(Date.now());
  useEffect(() => { const t = setTimeout(() => setBoWave('idle'), 2200); return () => clearTimeout(t); }, [boWave]);
  const h = 'Learn to code, by you.'.split(' ');
  const cta = user ? { to: '/learn', label: 'Open my path' } : { to: '/auth', label: 'Start for free' };
  return <div>
    <header className="nav-landing"><div className="container row" style={{ height: 72, justifyContent: 'space-between' }}>
      <Link to="/" aria-label="ByMe home"><Lockup height={26} /></Link>
      <nav className="row" aria-label="Site" style={{ gap: 8 }}><a href="#pricing" className="btn btn-ghost hide-sm">Pricing</a><Button variant="secondary" to={user ? '/learn' : '/auth'}>{user ? 'Open app' : 'Log in'}</Button></nav></div></header>

    <section className="hero" ref={heroRef as any}>
      <Blobs />
      <div className="container section" style={{ paddingTop: 72, paddingBottom: 96 }}>
        <div className="hero-grid">
          <div className="stack" style={{ gap: 24 }}>
            <motion.h1 className="display-xl" variants={listParent} initial="hidden" animate="show" transition={{ staggerChildren: .05 }} aria-label="Learn to code, by you.">
              {h.map((w, i) => <motion.span key={i} variants={wordReveal} style={{ display: 'inline-block', marginRight: '.25em', color: w === 'you.' ? 'var(--bm-primary-500)' : undefined }} aria-hidden>{w}</motion.span>)}
            </motion.h1>
            <motion.p className="body-l" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4 }} style={{ maxWidth: 520 }}>Short lessons, real code, and a path that builds itself around what you already know.</motion.p>
            <motion.div className="row" style={{ flexWrap: 'wrap' }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }}>
              <Button lg to={cta.to}>{cta.label}</Button><Button lg variant="secondary" onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })}>See how it works</Button></motion.div>
            <p className="body-s muted">No credit card. Your first unit is free.</p>
          </div>
          <motion.div style={{ y: hy, position: 'relative', minHeight: 380, display: 'grid', placeItems: 'center' }} onMouseEnter={() => { if (Date.now() - lastWave.current > 10000) { lastWave.current = Date.now(); setBoWave('waving'); } }}>
            <motion.div className="speech" initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .8, ...spring.bouncy }} style={{ position: 'absolute', top: 12, left: 8, maxWidth: 220, fontSize: 18 }}>Hi, I'm Bo! Ready for five minutes of Swift?</motion.div>
            <Bo state={boWave} size={240} />
            <div className="codewin" style={{ position: 'absolute', right: -8, bottom: -36, width: 240, transform: 'rotate(2deg)' }} aria-label="Sample code"><div className="bar"><i /><i /><i /></div><pre style={{ margin: 0, padding: '0 16px 16px' }}><span className="kw">let</span> you = <span className="st">"ready"</span>{'\n'}<span className="fn">print</span>(you)</pre></div>
          </motion.div>
        </div>
      </div>
    </section>

    <section id="how" className="section"><div className="container">
      <h2 className="display-l" style={{ textAlign: 'center', marginBottom: 48 }}>How it works</h2>
      <div ref={howRef} style={{ position: 'relative' }}>
        <svg className="hide-sm" aria-hidden width="100%" height="4" style={{ position: 'absolute', top: '50%', left: 0, right: 0, zIndex: 0 }}><motion.line x1="16%" y1="2" x2="84%" y2="2" stroke="var(--bm-primary-100)" strokeWidth="4" strokeLinecap="round" strokeDasharray="1" pathLength="1" style={{ pathLength: scrollYProgress }} /></svg>
        <div className="grid grid-3" style={{ position: 'relative', zIndex: 1 }}>
          {[['Tell us your level', 'how-step-1', 'Seven quick questions about you, your time, and your goal.'], ['We build your path', 'how-step-2', 'Type any topic. Your units and nodes are generated for you.'], ['Practice in short sessions', 'how-step-3', 'Five minutes at a time, with clear feedback and small rewards.']].map(([t, img, b], i) => (
            <motion.div key={t} className="card card-hover" {...cardRise} transition={{ ...cardRise.transition, delay: i * .08 }}>
              <img src={`/assets/illustrations/${img}.svg`} alt="" style={{ width: '100%', borderRadius: 12, marginBottom: 16 }} loading="lazy" />
              <div className="caption">Step <CountOnView to={i + 1} ms={600} /></div><h3 className="h3" style={{ margin: '4px 0 8px' }}>{t}</h3><p className="muted">{b}</p></motion.div>))}
        </div></div></div></section>

    <section className="section" style={{ background: 'var(--bm-primary-50)' }}><div className="container">
      <h2 className="display-l" style={{ textAlign: 'center', marginBottom: 48 }}>Three ways to practice</h2>
      <div className="grid grid-3">
        {([['Lessons', 'lessons', 'node-lesson', 'Learn one idea, then use it right away.'], ['Bugs', 'bugs', 'node-bug', 'Find the broken line and fix it.'], ['Projects', 'projects', 'node-project', 'Tick off requirements as you build.']] as const).map(([t, k, ic, b], i) => (
          <motion.div key={t} className="card card-hover" {...cardRise} transition={{ ...cardRise.transition, delay: i * .08 }}><Demo kind={k} /><div className="row"><Asset name={ic} size={32} /><h3 className="h3">{t}</h3></div><p className="muted" style={{ marginTop: 8 }}>{b}</p></motion.div>))}
      </div></div></section>

    <section className="section"><div className="container" style={{ textAlign: 'center' }}>
      <h2 className="display-l" style={{ marginBottom: 32 }}>Learn Swift, one step at a time.</h2>
      <div className="marquee" aria-label="Topics you can learn"><div className="marquee-track">{[...topics, ...topics].map((t, i) => <span className="chip" key={i} style={{ height: 44, padding: '0 20px', fontSize: 16 }} aria-hidden={i >= topics.length}><Asset name="topic-swift" size={20} />{t}</span>)}</div></div>
    </div></section>

    <section className="section"><div className="container grid grid-2" style={{ alignItems: 'center', gap: 48 }}>
      <div><div className="display-xl" style={{ color: 'var(--bm-primary-500)' }}><CountOnView to={5} /> minutes</div><h2 className="h1" style={{ margin: '8px 0 12px' }}>Built for busy days.</h2><p className="body-l muted">One node fits between meetings. Your streak only needs one small win a day.</p></div>
      <div className="card" style={{ overflow: 'auto' }}><Calendar /></div></div></section>

    <section id="pricing" className="section" style={{ background: 'var(--bm-primary-50)' }}><div className="container">
      <h2 className="display-l" style={{ textAlign: 'center', marginBottom: 24 }}>Pricing</h2>
      <div style={{ textAlign: 'center', marginBottom: 32 }}><Segmented id="bill" value={yearly ? 'y' : 'm'} onChange={v => setYearly(v === 'y')} options={[{ value: 'm', label: 'Monthly' }, { value: 'y', label: 'Yearly' }]} /></div>
      <div className="grid grid-2" style={{ maxWidth: 820, margin: '0 auto' }}>
        <div className="card plan"><h3 className="h3">Free</h3><p className="display-l num" style={{ margin: '8px 0' }}>$0</p><PlanList items={['5 energy, refills over time', 'Lessons, bugs, and projects', 'Streaks, quests, and chests']} /><Button variant="secondary" block to="/auth" >Start for free</Button></div>
        <div className="card plan hl"><span className="chip chip-reward shimmer-badge" style={{ position: 'absolute', top: -14, right: 20 }}>7-day free trial</span><h3 className="h3">Super</h3>
          <p className="display-l num" style={{ margin: '8px 0' }}>{yearly ? '$59.99' : '$9.99'}<span className="body-l muted">/{yearly ? 'year' : 'month'}</span></p><PlanList items={['Unlimited energy', 'No waiting between sessions', 'All units', 'Streak freeze each week']} /><Button block className="shinebtn" to="/super">Try Super free</Button></div></div>
      <p className="body-s muted" style={{ textAlign: 'center', maxWidth: 640, margin: '24px auto 0' }}>7 days free, then $9.99 per month, or $59.99 per year. Renews automatically. Cancel anytime in your account settings.</p>
    </div></section>

    <section className="section"><div className="container"><div className="band">
      <FloatShapes /><h2 className="display-l" style={{ position: 'relative' }}>Your first five minutes are waiting.</h2>
      <div style={{ marginTop: 24, position: 'relative' }}><Button variant="accent" lg magnetic to={cta.to}>{cta.label}</Button></div></div></div></section>

    <footer className="footer"><div className="container"><div className="footgrid">
      <div><Lockup height={22} /><p className="muted body-s" style={{ marginTop: 12 }}>Learn to code, by you.</p></div>
      {[['Product', ['Learn', 'Quests', 'Super']], ['Learn', ['Swift basics']], ['Company', ['About', 'Contact']], ['Legal', ['Privacy Policy', 'Terms of Use', 'Accessibility statement']]].map(([h, ls]) => <div key={h as string}><b className="caption">{h as string}</b>{(ls as string[]).map(l => <a key={l} href="#" onClick={e => e.preventDefault()} className="body-s">{l}</a>)}</div>)}</div>
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 32, flexWrap: 'wrap' }}><span className="body-s muted">© {new Date().getFullYear()} ByMe</span>
        <div className="row"><motion.a whileHover={{ scale: 1.1 }} href="#" aria-label="GitHub" className="btn-icon" onClick={e => e.preventDefault()}><Icon name="github" /></motion.a>
          <label className="body-s muted">Language <select defaultValue="en" style={{ marginLeft: 6, height: 32, borderRadius: 8, border: '1px solid var(--bm-ink-200)', background: 'var(--bm-surface)', color: 'var(--bm-ink-900)' }}><option value="en">English</option></select></label></div></div></div></footer>
  </div>;
}
function HeroProgress() { const [v, setV] = useState(0); useEffect(() => { const t = setTimeout(() => setV(.6), 700); return () => clearTimeout(t); }, []); return <Progress value={v} label="Sample progress" />; }
function PlanList({ items }: { items: string[] }) {
  const [r, seen] = useInViewOnce<HTMLUListElement>();
  return <ul ref={r} className="checks" style={{ margin: '16px 0 24px' }}>{items.map((t, i) => <li key={t}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><MPath d="M20 6 9 17l-5-5" fill="none" stroke="var(--bm-success-500)" strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={seen ? { pathLength: 1 } : {}} transition={{ delay: i * .1, duration: .3 }} /></svg>{t}</li>)}</ul>;
}
function FloatShapes() {
  const shapes = [['◇', 8, 12, 7], ['○', 82, 20, 9], ['{ }', 20, 70, 11], ['△', 70, 66, 6], ['[ ]', 48, 12, 8], ['○', 92, 74, 10]] as const;
  return <div className="ambient" aria-hidden>{shapes.map(([c, x, y, p], i) => <motion.span key={i} animate={{ y: [0, -14 - i * 2, 0], rotate: [-12, 12, -12] }} transition={{ duration: p, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, fontSize: 32, fontWeight: 800, opacity: .25, color: '#fff' }}>{c}</motion.span>)}</div>;
}
