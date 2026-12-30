import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { buildPath } from '../features/generator';
import { Mark } from '../brand/Logo';
import { Bo, TEACHERS, TEACHER_ORDER } from '../brand/Bo';
import { Button, Segmented } from '../components/ui';
import { useReduce, useInViewOnce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { useStore } from '../features/store';
import { unitThemes } from '../lib/util';

const orbit = [
  { icon: 'node-lesson', c: 0, x: -150, y: -110, d: 0 }, { icon: 'node-bug', c: 2, x: 150, y: -80, d: .6 },
  { icon: 'node-project', c: 3, x: -140, y: 120, d: 1.2 }, { icon: 'node-boss', c: 4, x: 140, y: 130, d: 1.8 },
];
const feats = [
  { icon: 'node-lesson', c: 0, t: 'Bite-size levels', b: 'Each level takes about five minutes: an idea, a few questions, and a line of code you write yourself.' },
  { icon: 'node-bug', c: 2, t: 'Hunt real bugs', b: 'Spot the broken line before the compiler does. It trains you to read code, not just type it.' },
  { icon: 'node-project', c: 3, t: 'Build small things', b: 'Every unit ends with a mini project that checks your code against clear requirements.' },
];
const rustUnits = ['Hello, Rust', 'Variables', 'Control flow', 'Ownership', 'Structs & enums', 'Collections & errors'];
const swiftUnits = ['Hello, Swift', 'Values', 'Strings', 'Decisions', 'Loops', 'Collections & functions', 'Optionals', 'Dictionaries & sets', 'Better functions', 'Structs', 'Enums & switch', 'Closures'];
const themeOf = [0, 3, 1, 4, 2, 5, 3, 0, 5, 1, 4, 2];

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [r, seen] = useInViewOnce<HTMLDivElement>(); const reduce = useReduce();
  return <motion.div ref={r} initial={reduce ? false : { opacity: 0, y: 24 }} animate={seen ? { opacity: 1, y: 0 } : {}} transition={{ ...spring.gentle, delay }}>{children}</motion.div>;
}

export default function Landing() {
  const [course, setCourse] = useState('Swift');
  const user = useStore(s => s.user); const reduce = useReduce();
  const cta = user ? { to: '/learn', label: 'Continue learning' } : { to: '/auth', label: 'Get started' };
  const nav = useNavigate();
  // No questions first: guest, Swift, straight into the feed.
  const instant = async () => { const s = useStore.getState(); s.signIn('', true); s.setPath('Swift', await buildPath('Swift', {}), {}); nav('/feed'); };
  return <div style={{ background: 'var(--bm-canvas)', minHeight: '100vh' }}>
    <div className="container">
      <header className="l3-nav">
        <Link to="/" className="v3-brand" style={{ padding: 0 }} aria-label="ByMe home"><Mark size={34} /><b>ByMe</b></Link>
        <Button variant="secondary" to={user ? '/learn' : '/auth'}>{user ? 'Open app' : 'Log in'}</Button>
      </header>

      <section className="l3-hero">
        <div>
          <motion.h1 initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={spring.gentle}>Learn <em>Swift</em> or <em>Rust</em>,<br />one level at a time.</motion.h1>
          <motion.p initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.gentle, delay: .1 }}>Ninety short levels take you from your first print to closures in Swift and ownership in Rust. Free, in your browser, no setup.</motion.p>
          <motion.div className="cta" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.gentle, delay: .2 }}>
            {user ? <Button lg block to={cta.to}>{cta.label}</Button> : <Button lg block onClick={instant}>Start swiping</Button>}
            {!user && <Button lg block variant="secondary" to="/auth">Set up my path or sign in</Button>}
          </motion.div>
        </div>
        <div className="l3-stage" aria-hidden>
          <div className="ring" style={{ width: 360, height: 360 }} /><div className="ring" style={{ width: 240, height: 240 }} />
          {orbit.map(o => { const [a, b] = unitThemes[o.c]; return <motion.span key={o.icon} className="l3-float" style={{ background: a, boxShadow: `0 6px 0 ${b}`, x: o.x, y: o.y }}
            animate={reduce ? {} : { y: [o.y, o.y - 12, o.y] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: o.d }}><img src={`/assets/icons/${o.icon}.svg`} alt="" /></motion.span>; })}
          <motion.div initial={reduce ? false : { y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring.bouncy, delay: .3 }}><Bo state="waving" size={180} /></motion.div>
        </div>
      </section>
    </div>

    <section className="l3-band"><div className="container">
      <Reveal><h2 className="h2">Why it sticks</h2><p className="muted" style={{ fontSize: 18, maxWidth: 560 }}>Short wins every day beat long sessions once a month.</p></Reveal>
      <div className="l3-feats">{feats.map((f, i) => { const [a, b] = unitThemes[f.c]; return <Reveal key={f.t} delay={i * .08}><div className="card l3-feat">
        <span className="ic" style={{ background: a, boxShadow: `0 5px 0 ${b}` }}><img src={`/assets/icons/${f.icon}.svg`} alt="" /></span>
        <h3 className="h3" style={{ margin: '0 0 8px' }}>{f.t}</h3><p className="muted" style={{ margin: 0 }}>{f.b}</p></div></Reveal>; })}</div>
    </div></section>

    <section className="l3-band"><div className="container">
      <Reveal><h2 className="h2">Meet your teachers</h2><p className="muted" style={{ fontSize: 18, maxWidth: 560 }}>Bo the penguin shows you around. Every unit has its own teacher who cheers you on, but never gives away the answer.</p></Reveal>
      <div className="l3-teachers">{TEACHER_ORDER.map((k, i) => <Reveal key={k} delay={i * .06}><div className="card l3-teacher"><Bo kind={k} state={i === 0 ? 'waving' : 'happy'} size={88} /><b>{TEACHERS[k].name}</b><span className="caption">{TEACHERS[k].role}</span></div></Reveal>)}</div>
    </div></section>

    <section className="l3-band"><div className="container l3-split">
      <Reveal><h2 className="h2">Two courses. Ninety levels.</h2><p className="muted" style={{ fontSize: 18 }}>Every unit has two lessons, a bug hunt, a mini project and a boss round. Finish a unit to open its chest.</p>
        <div style={{ marginTop: 16 }}><Segmented id="landing-course" value={course} onChange={setCourse} options={[{ value: 'Swift', label: 'Swift' }, { value: 'Rust', label: 'Rust' }]} /></div>
        <div className="row" style={{ gap: 20, marginTop: 20 }}><Bo state="proud" size={96} /><p style={{ margin: 0, fontWeight: 800, color: 'var(--bm-ink-900)' }}>Finish a unit and its teacher<br />hands you the chest.</p></div></Reveal>
      <div className="l3-units">{(course === 'Swift' ? swiftUnits : rustUnits).map((u, i) => { const [a, b] = unitThemes[(course === 'Swift' ? themeOf : [2, 4, 0, 5, 1, 3])[i]]; return <Reveal key={u} delay={i * .06}><div className="l3-unit" style={{ background: a, boxShadow: `0 5px 0 ${b}` }}>
        <div style={{ flex: 1 }}><span>Unit {i + 1}</span><div>{u}</div></div><span>5 levels</span></div></Reveal>; })}</div>
    </div></section>

    <section className="l3-final"><div className="container">
      <Reveal><Bo state="celebrating" size={120} /><h2 className="h2" style={{ fontSize: 40, lineHeight: '46px', margin: '16px 0 24px' }}>Your first level takes five minutes.</h2>
        <div style={{ maxWidth: 320, margin: '0 auto' }}>{user ? <Button lg block to={cta.to}>{cta.label}</Button> : <Button lg block onClick={instant}>Start swiping</Button>}</div></Reveal>
    </div></section>

    <footer className="container l3-foot">
      <span className="row" style={{ gap: 10 }}><Mark size={26} /><b style={{ color: 'var(--bm-ink-900)' }}>ByMe</b> · Learn to code, by you.</span>
      <nav aria-label="Footer"><Link to="/settings">Privacy</Link></nav>
    </footer>
  </div>;
}
