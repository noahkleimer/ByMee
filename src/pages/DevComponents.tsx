import { useState } from 'react';
import { Bo, BO_STATES, type BoState } from '../brand/Bo';
import { Lockup, Mark, LogoLoader } from '../brand/Logo';
import { CodeBlock, ConsolePanel } from '../components/Code';
import { Asset } from '../components/Icon';
import { Button, Confetti, CountUp, Modal, Pill, Progress, Ring, Segmented, Skeleton, Switch, Tooltip, Typewriter } from '../components/ui';
import { Chest } from '../components/Chest';
import { useStore } from '../features/store';

const S = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="devsec"><h2 className="h2">{t}</h2><div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-start', gap: 16, marginTop: 12 }}>{children}</div></section>;
export default function DevComponents() {
  const [bo, setBo] = useState<BoState>('idle'); const [m, setM] = useState(false); const [sw, setSw] = useState(true); const [seg, setSeg] = useState('a'); const [p, setP] = useState(.4); const [boom, setBoom] = useState(false); const toast = useStore(s => s.toast);
  return <div className="container" style={{ padding: '32px 32px 96px' }}><h1 className="display-l">ByMe components</h1><p className="muted">Every component with its states and motion.</p>
    <S t="Logo"><Mark size={96} animate /><Mark size={96} variant="mono" /><div style={{ background: '#1B1640', padding: 16, borderRadius: 16 }}><Mark size={96} variant="reversed" /></div><Lockup height={36} /><Lockup height={30} stacked /><LogoLoader /></S>
    <S t="Bo"><div className="stack"><Bo state={bo} size={160} /><div className="row" style={{ flexWrap: 'wrap' }}>{BO_STATES.map(s => <button key={s} className="chip" aria-pressed={bo === s} onClick={() => setBo(s)}>{s}</button>)}</div></div></S>
    <S t="Buttons"><Button>Primary</Button><Button variant="accent">Accent</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button><Button disabled>Disabled</Button><Button loading>Loading</Button><Button success>Saved</Button></S>
    <S t="Inputs"><div className="field" style={{ width: 280 }}><input id="d1" placeholder=" " /><label htmlFor="d1">Email</label></div><div className="field error" style={{ width: 280 }}><input id="d2" placeholder=" " defaultValue="oops" /><label htmlFor="d2">Email</label><p className="help">Enter a valid email.</p></div></S>
    <S t="Chips & answer cards"><span className="chip">Chip</span><span className="chip selected">Selected</span>{['', 'selected', 'correct', 'wrong', 'reveal'].map((c, i) => <button key={i} className={'answer ' + c} style={{ width: 220 }}><span className="letter">{'ABCDE'[i]}</span>{c || 'default'}</button>)}</S>
    <S t="Progress & counters"><div style={{ width: 280 }} className="stack"><Progress value={p} /><Button variant="secondary" onClick={() => setP(v => (v >= 1 ? .1 : v + .3))}>Advance</Button></div><Pill icon={<Asset name="gem" size={24} />} value={42} label="Gems" /><span className="display-l"><CountUp to={1280} /></span><div style={{ background: '#5B4CFF', padding: 16, borderRadius: 16, color: '#fff' }}><Ring value={.85} size={96} /></div></S>
    <S t="Code & console"><div style={{ width: 420 }}><CodeBlock code={'# sample\nname = "you"\nprint(name, 3)'} lang="sample" /></div><div style={{ width: 420 }}><ConsolePanel lines={[{ text: 'hello, you' }, { kind: 'warn', text: 'sample warning' }, { kind: 'err', text: 'sample error' }]} status="ok" onRun={() => {}} /></div></S>
    <S t="Skeleton"><Skeleton circle w={72} h={72} /><Skeleton w={240} h={72} /></S>
    <S t="Overlays"><Button variant="secondary" onClick={() => setM(true)}>Modal</Button><Button variant="secondary" onClick={() => toast('success', 'Saved.')}>Toast</Button><Button variant="secondary" onClick={() => toast('reward', '+10 XP')}>Reward toast</Button><Tooltip text="Tooltip"><Button variant="ghost">Hover me</Button></Tooltip><Button variant="secondary" onClick={() => { setBoom(false); setTimeout(() => setBoom(true), 20); }}>Confetti</Button></S>
    <S t="Controls"><Switch label="Demo" checked={sw} onChange={setSw} /><Segmented id="dev" value={seg} onChange={setSeg} options={[{ value: 'a', label: 'One' }, { value: 'b', label: 'Two' }]} /><span style={{ fontSize: 24 }}><Typewriter text="Typewriter text" /></span></S>
    <S t="Chest"><div style={{ background: 'linear-gradient(135deg,#5B4CFF,#8B7CFF)', color: '#fff', padding: 32, borderRadius: 28, width: '100%' }}><Chest reason="Demo" rewards={[{ kind: 'gem', amount: 10 }, { kind: 'xp', amount: 20 }]} onCollect={() => {}} /></div></S>
    <Confetti run={boom} /><Modal open={m} onClose={() => setM(false)} title="Demo"><h2 className="h3">Modal</h2><p className="muted" style={{ margin: '8px 0 16px' }}>Escape closes it.</p><Button onClick={() => setM(false)}>Close</Button></Modal></div>;
}
