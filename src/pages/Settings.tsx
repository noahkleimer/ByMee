import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, Segmented, Switch } from '../components/ui';
import { useStore } from '../features/store';
import { providerName } from '../features/generator';
import { GOALS } from '../features/momentum';
import { ReminderSettings } from '../features/retention/Reminders';
import { CourseSwitch } from '../components/CourseSwitch';

const Row = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', padding: '12px 0', borderBottom: '1px solid var(--bm-ink-100)', gap: 12 }}><div style={{ flex: '1 1 190px' }}><b style={{ color: 'var(--bm-ink-900)' }}>{title}</b>{sub && <p className="body-s muted">{sub}</p>}</div>{children}</div>;
const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="card" aria-label={title}><h2 className="h3" style={{ marginBottom: 8 }}>{title}</h2>{children}</section>;
export default function Settings() {
  const s = useStore(); const n = useNavigate(); const [del, setDel] = useState(0);
  const preview = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const exp = () => { const { toasts, pendingChest, ...data } = useStore.getState() as any; const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v !== 'function')); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' })); a.download = 'byme-data.json'; a.click(); };
  return <div className="stack" style={{ gap: 24 }}><h1 className="h1">Settings</h1>
    <Sec title="Account"><Row title={s.user?.guest ? 'Guest' : s.user?.name || 'Learner'} sub={s.user?.guest ? 'Progress is kept on this device until you sign in.' : 'Signed in on this device'}><Button variant="secondary" onClick={() => { s.signOut(); nav('/'); }}>Log out</Button></Row></Sec>
    <Sec title="Appearance"><Row title="Theme" sub="System follows your device."><Segmented id="theme" value={s.theme} onChange={v => s.set({ theme: v })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} /></Row>
      <motion.div className="card" animate={{ backgroundColor: preview ? '#1A1537' : '#FFFFFF', color: preview ? '#F4F3FF' : '#1B1640' }} transition={{ duration: .3 }} style={{ marginTop: 12, padding: 16 }} aria-hidden>Preview: this card morphs between themes.</motion.div>
      <Row title="Reduce motion" sub="System follows your device. On removes loops and movement."><Segmented id="motion" value={s.motion} onChange={v => s.set({ motion: v })} options={[{ value: 'system', label: 'System' }, { value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} /></Row></Sec>
    <Sec title="Learning"><Row title="Show Bo" sub="Bo reacts to your answers. Bo never gives answers."><Switch label="Show Bo" checked={s.bo} onChange={v => s.set({ bo: v })} /></Row>
      <Row title="Mascot speech" sub="When off, Bo still reacts visually."><Switch label="Mascot speech" checked={s.speech} onChange={v => s.set({ speech: v })} /></Row>
      <Row title="Sound and voice" sub="Off by default. Reads feed clips aloud."><Switch label="Sound effects" checked={s.sound} onChange={v => s.set({ sound: v })} /></Row>
      <Row title="Daily goal" sub="XP you want to earn each day."><Segmented id="goal" value={String(s.goal)} onChange={v => s.set({ goal: Number(v) })} options={GOALS.map(g => ({ value: String(g), label: `${g} XP` }))} /></Row>
      <Row title="Course" sub="Your progress in each course is kept."><CourseSwitch /></Row>
      <Row title="Content source" sub="Where lessons come from."><span className="chip">{providerName}</span></Row></Sec>
    <Sec title="Notifications"><ReminderSettings /></Sec>
    <Sec title="Privacy"><p className="muted">Your progress is stored on this device. Nothing is sent anywhere until you connect an account service.</p></Sec>
    <Sec title="Data"><Row title="Export your data" sub="Download everything as JSON."><Button variant="secondary" onClick={exp}>Export JSON</Button></Row>
      <Row title="Delete account" sub="Removes all progress from this device."><Button variant="danger" onClick={() => setDel(1)}>Delete account</Button></Row></Sec>
    <Modal open={del > 0} onClose={() => setDel(0)} critical={del === 2} title="Delete account"><h2 className="h3">{del === 1 ? 'Delete your account?' : 'This cannot be undone.'}</h2><p className="muted" style={{ margin: '8px 0 20px' }}>{del === 1 ? 'All your progress, gems, and streak will be removed.' : 'Tap delete once more to remove everything.'}</p>
      <div className="row" style={{ justifyContent: 'flex-end' }}><Button variant="secondary" onClick={() => setDel(0)}>Keep my account</Button><Button variant="danger" onClick={() => { if (del === 1) setDel(2); else { localStorage.removeItem('byme-v2'); location.href = '/'; } }}>{del === 1 ? 'Continue' : 'Delete everything'}</Button></div></Modal></div>;
  function nav(p: string) { n(p); }
}
