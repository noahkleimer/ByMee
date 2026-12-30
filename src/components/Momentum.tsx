import { motion } from 'framer-motion';
import { useStore, weekKey } from '../features/store';
import { leagueOf } from '../features/momentum';
import { useNow } from '../motion/hooks';
import { spring } from '../motion/motion';
import { dayKey, fmtMs } from '../lib/util';

/** Countdown while every level pays double XP. */
export function BoostPill() {
  const until = useStore(s => s.boostUntil); const now = useNow(1000); const left = until - now;
  if (left <= 0) return null;
  return <motion.span className="boostpill" role="timer" aria-label={`Double XP, ${Math.ceil(left / 60000)} minutes left`} initial={{ scale: 0 }} animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 1, repeat: Infinity }}>2× XP <span className="num">{fmtMs(left)}</span></motion.span>;
}

export function GoalRing({ value, goal, size = 64 }: { value: number; goal: number; size?: number }) {
  const v = Math.min(1, value / goal);
  return <span className="goalring" style={{ width: size, height: size }} role="meter" aria-label="Daily goal" aria-valuenow={Math.min(value, goal)} aria-valuemin={0} aria-valuemax={goal}>
    <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" className="track" />
      <motion.circle cx="32" cy="32" r="26" className="val" transform="rotate(-90 32 32)" strokeDasharray="163.4" initial={{ strokeDashoffset: 163.4 }} animate={{ strokeDashoffset: 163.4 * (1 - v) }} transition={{ duration: 1.1, ease: [.2, .8, .2, 1] }} /></svg>
    <b>{v >= 1 ? '✓' : `${Math.round(v * 100)}%`}</b>
  </span>;
}

/** Today's goal and this week's league, at the top of the path. */
export function TodayCard() {
  const s = useStore(); const xp = s.daily.day === dayKey() ? s.daily.xp : 0;
  const week = s.weekXp.week === weekKey() ? s.weekXp.xp : 0; const lg = leagueOf(week);
  const toNext = lg.next ? (week - lg.min) / (lg.next.min - lg.min) : 1;
  return <div className="card today">
    <GoalRing value={xp} goal={s.goal} />
    <div style={{ flex: 1, minWidth: 130 }}><b>{xp >= s.goal ? 'Daily goal reached' : `${s.goal - xp} XP to today's goal`}</b><p className="body-s muted num">{xp} of {s.goal} XP</p></div>
    <div className="league">
      <span className="badge" style={{ background: lg.color }} aria-hidden />
      <div style={{ minWidth: 120 }}><b>{lg.name} league</b>
        <div className="lbar"><motion.i style={{ background: lg.next?.color ?? lg.color }} initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(toNext, .03) }} transition={spring.gentle} /></div>
        <p className="body-s muted num">{lg.next ? `${lg.next.min - week} XP to ${lg.next.name}` : `${week} XP this week`}</p></div>
    </div>
    <BoostPill />
  </div>;
}
