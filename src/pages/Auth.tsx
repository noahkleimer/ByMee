import { MPath } from '../motion/motion';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lockup } from '../brand/Logo';
import { Button, Blobs } from '../components/ui';
import { Icon } from '../components/Icon';
import { useStore } from '../features/store';
import { spring } from '../motion/motion';

/** No auth backend is connected: sign-in is local-only until you wire /api/auth (see README). */
export default function Auth() {
  const { signIn, toast, onboarded } = useStore(); const nav = useNavigate();
  const [email, setEmail] = useState(''); const [err, setErr] = useState(''); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false);
  const go = (name: string, guest = false) => { signIn(name, guest); nav(onboarded ? '/learn' : '/onboarding'); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Enter an email like name@example.com.'); return; } setErr(''); setBusy(true); setTimeout(() => { setBusy(false); setSent(true); }, 700); };
  return <div className="auth-wrap"><Blobs />
    <motion.div className="card" style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1, padding: 32 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}><Link to="/" aria-label="ByMe home"><Lockup height={28} /></Link></div>
      <AnimatePresence mode="wait" initial={false}>
        {!sent ? <motion.div key="form" exit={{ opacity: 0, x: -24 }} className="stack">
          <h1 className="h2" style={{ textAlign: 'center' }}>Welcome to ByMe</h1>
          <Button variant="secondary" block onClick={() => { toast('info', 'Demo sign-in. No account server is connected yet.'); go('Learner'); }}><span aria-hidden style={{ fontWeight: 800 }}>G</span> Continue with Google</Button>
          <Button variant="secondary" block onClick={() => { toast('info', 'Demo sign-in. No account server is connected yet.'); go('Learner'); }}><Icon name="github" size={20} /> Continue with GitHub</Button>
          <div className="row muted body-s"><hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--bm-ink-200)' }} />or<hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--bm-ink-200)' }} /></div>
          <form onSubmit={submit} noValidate className="stack" style={{ gap: 12 }}>
            <div className={'field' + (err ? ' error' : '')}><input id="email" type="email" placeholder=" " value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!err} aria-describedby={err ? 'email-err' : undefined} /><label htmlFor="email">Email</label>{err && <p className="help" id="email-err" role="alert">{err}</p>}</div>
            <Button type="submit" block loading={busy}>Use email</Button></form>
          <Button variant="ghost" block onClick={() => go('', true)}>Try without an account</Button>
          <p className="body-s muted" style={{ textAlign: 'center' }}>Guest progress stays on this device until you sign in.</p>
        </motion.div> : <motion.div key="sent" className="stack" style={{ alignItems: 'center', textAlign: 'center' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <motion.div initial={{ y: 80, opacity: 0, rotate: 0 }} animate={{ y: 0, opacity: 1, rotate: 6 }} transition={spring.bouncy} style={{ position: 'relative', color: 'var(--bm-primary-500)' }}><Icon name="mail" size={72} stroke={1.6} />
            <svg width="28" height="28" viewBox="0 0 24 24" style={{ position: 'absolute', right: -6, bottom: -4, background: 'var(--bm-success-500)', borderRadius: '50%', padding: 4 }}><MPath d="M20 6 9 17l-5-5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .5, duration: .3 }} /></svg></motion.div>
          <h1 className="h2">Check your inbox.</h1><p className="muted">We sent a sign-in link to <b>{email}</b>.</p>
          <Button variant="secondary" onClick={() => go(email.split('@')[0])}>Continue (demo, no email server)</Button><Button variant="ghost" onClick={() => setSent(false)}>Use a different email</Button>
        </motion.div>}
      </AnimatePresence></motion.div></div>;
}
