import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Bo, teacherFor, TEACHERS } from '../../brand/Bo';
import { Button, Switch } from '../../components/ui';
import { RollNumber } from '../../components/Celebrate';
import { useStore } from '../store';
import { dayKey } from '../../lib/util';
import { spring } from '../../motion/motion';
import { planReminders, returnChance, topMotivation, usualHour, type Via } from './model';
import { askPermission, cancelAll, native, onTapped, schedule, sendTest, supported } from './notify';

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;
let opened = false;

/** Records how the app was opened and keeps the reminder schedule in step with your progress. */
export function ReminderEngine() {
  const logOpen = useStore(s => s.logOpen), logCrash = useStore(s => s.logCrash);
  const { ret, streak, stars, mistakes, path } = useStore();
  useEffect(() => {
    if (!opened) { opened = true; const via = new URLSearchParams(location.search).get('via'); logOpen(via === 'notification' || via === 'shortcut' ? via as Via : 'icon'); }
    const crash = () => logCrash();
    addEventListener('error', crash); addEventListener('unhandledrejection', crash);
    const off = onTapped(() => logOpen('notification'));
    return () => { removeEventListener('error', crash); removeEventListener('unhandledrejection', crash); off(); };
  }, []);
  useEffect(() => {
    const run = () => (ret.reminders === 'on' ? schedule(planReminders(useStore.getState())) : cancelAll()).catch(() => {});
    run();
    // Keep today's and yesterday's estimate, so the change is visible.
    const st = useStore.getState(), today = dayKey(), latest = returnChance(st).percent, p = st.ret.prob;
    if (!p || p.day !== today || p.latest !== latest) st.patchRet({ prob: { day: today, latest, previous: p && p.day !== today ? p.latest : p?.previous } });
    const vis = () => { if (document.visibilityState === 'visible') run(); };
    document.addEventListener('visibilitychange', vis); return () => document.removeEventListener('visibilitychange', vis);
  }, [ret.reminders, ret.hours, streak, stars, mistakes.length, path.length]);
  return null;
}

async function turnOn() {
  const s = useStore.getState();
  if (await askPermission()) { s.setReminders('on'); s.toast('success', `Reminders on. Usual time: ${hh(usualHour(s.ret.hours))}.`); return; }
  s.setReminders('off');
  s.toast('info', supported ? 'Notifications are blocked. Allow them in your device settings to get reminders.' : 'This browser cannot show notifications.');
}

/** On the path: the one-time question after your first level, and a quiet in-app hint if reminders stay off. */
export function ReminderCard() {
  const s = useStore();
  const finished = Object.keys(s.stars).length; const today = dayKey();
  const ui = Math.max(0, s.path.findIndex(u => u.nodes.some(n => !(n.id in s.stars))));
  const kind = teacherFor(ui); const hour = usualHour(s.ret.hours);
  const ask = s.ret.reminders === 'ask' && (finished > 0 || s.feed.correct >= 5) && supported;
  const hint = s.ret.reminders === 'off' && s.ret.hintDay !== today && new Date().getHours() >= hour ? topMotivation(s) : null;
  if (!ask && !hint) return null;
  return <motion.div className="card remindcard" initial={{ opacity: 0, y: -24, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring.bouncy}>
    <motion.span animate={{ rotate: [0, -9, 9, -5, 5, 0] }} transition={{ duration: .9, delay: .5, repeat: Infinity, repeatDelay: 3 }}><Bo kind={kind} state="waving" size={64} /></motion.span>
    <div style={{ flex: 1, minWidth: 180 }}>
      <b className="h3">{ask ? `Should ${TEACHERS[kind].name} remind you at ${hh(hour)}?` : hint!.title}</b>
      <p className="body-s muted">{ask ? 'One message a day at most. Turn it off any time in Settings.' : hint!.body}</p>
    </div>
    <div className="row" style={{ gap: 8 }}>
      {ask ? <><Button onClick={turnOn}>Remind me</Button><Button variant="ghost" onClick={() => s.setReminders('off')}>No thanks</Button></>
        : <><Button variant="secondary" onClick={turnOn}>Turn on</Button><Button variant="ghost" onClick={() => s.patchRet({ hintDay: today })}>Not today</Button></>}
    </div>
  </motion.div>;
}

/** Settings block: the switch, the next message, and the estimate that drives it. */
export function ReminderSettings() {
  const s = useStore(); const on = s.ret.reminders === 'on';
  const next = planReminders(s)[0]; const chance = returnChance(s); const delta = s.ret.prob?.previous === undefined ? 0 : chance.percent - s.ret.prob.previous;
  const when = `${next.at.toDateString() === new Date().toDateString() ? 'Today' : 'Tomorrow'} at ${hh(next.at.getHours())}`;
  return <>
    <div className="row" style={{ justifyContent: 'space-between', gap: 16, padding: '12px 0' }}>
      <div><b>Daily reminder</b><p className="body-s muted">{native ? 'Arrives even when the app is closed.' : 'On the website it arrives only while ByMe is open in a tab. The Android app also reminds you when closed.'}</p></div>
      <Switch label="Daily reminder" checked={on} onChange={v => v ? turnOn() : s.setReminders('off')} />
    </div>
    {on && <div className="notifpreview">
      <img src="/assets/brand/apple-touch-icon-180.png" alt="" width={40} height={40} />
      <div style={{ flex: 1, minWidth: 0 }}><span className="body-s muted">{when}</span><b>{next.title}</b><span className="body-s">{next.body}</span></div>
    </div>}
    {on && <Button variant="secondary" onClick={() => { sendTest(next).then(() => s.toast('info', native ? 'Test reminder arrives in 5 seconds.' : 'Test reminder sent.')).catch(() => s.toast('error', 'The test reminder could not be shown.')); }}>Send a test reminder</Button>}
    <div className="chance">
      <div className="ring">
        <svg viewBox="0 0 120 120" role="meter" aria-label="Chance you come back tomorrow" aria-valuenow={chance.percent} aria-valuemin={0} aria-valuemax={100}>
          <circle cx="60" cy="60" r="50" className="track" />
          <motion.circle cx="60" cy="60" r="50" className="val" transform="rotate(-90 60 60)" strokeDasharray="314.2" initial={{ strokeDashoffset: 314.2 }} animate={{ strokeDashoffset: 314.2 * (1 - chance.percent / 100) }} transition={{ duration: 1.3, ease: [.2, .8, .2, 1] }} />
        </svg>
        <div><b className="num"><RollNumber from={0} to={chance.percent} />%</b></div>
      </div>
      <div style={{ flex: 1, minWidth: 220 }}>
        <b className="h3" style={{ display: 'block', margin: 0 }}>Will you come back tomorrow?</b>
        {delta !== 0 && <p className="body-s muted">{delta > 0 ? `Up ${delta}` : `Down ${-delta}`} points since the last day you opened ByMe.</p>}
        <ul>{chance.factors.map((f, i) => <motion.li key={f.label} className={f.w > 0 ? 'up' : 'down'} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25 + i * .08 }}><span aria-label={f.w > 0 ? 'helps' : 'hurts'}>{f.w > 0 ? '▲' : '▼'}</span>{f.label}</motion.li>)}</ul>
      </div>
      <p className="body-s muted" style={{ flexBasis: '100%' }}>A simple estimate worked out on this device from how you use ByMe. It sets the reminder time and is never sent anywhere.</p>
    </div>
  </>;
}
