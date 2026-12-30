// A comedy break between exercises: two teachers, a few lines, one punchline.
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Bo, TEACHERS, type TeacherKind } from '../brand/Bo';
import { ClipFrame, usePlayer, useVoice, words, WORD } from './clip';
import type { Skit } from '../features/feedHumor';
import { useReduce } from '../motion/hooks';
import { spring } from '../motion/motion';
import { cx } from '../lib/util';

export function FeedSkit({ skit, active }: { skit: Skit; active: boolean }) {
  const reduce = useReduce(); const [paused, setPaused] = useState(false); const clip = usePlayer(active && !paused, reduce);
  useEffect(() => { if (active) clip.reset(); else setPaused(false); }, [active]);
  const cast = [...new Set(skit.lines.map(l => l[0]))] as TeacherKind[];
  const starts: number[] = []; let at = 600; for (const [, line] of skit.lines) { starts.push(at); at += words(line).length * WORD + 1000; }
  const t = clip.t; const said = starts.filter(x => t >= x).length; const sting = t > at + 200; const length = at + 1400;
  const speaker = said && !sting ? skit.lines[said - 1][0] : null;
  useVoice(active, paused, said ? skit.lines[said - 1][1] : '');
  return <ClipFrame id={skit.id} type="skit" active={active} paused={paused} setPaused={setPaused} onReplay={clip.reset} progress={t / length} tint="#B44BE0" hint={sting}
    meta={<><b>Teachers’ lounge</b><span>{skit.title}</span></>}>
    <div className="vstage skit">
      <div className="chat">{skit.lines.slice(0, said).map(([who, line], i) => <motion.p key={i} className={cx('say', cast.indexOf(who) % 2 ? 'r' : 'l')} initial={reduce ? false : { scale: .3, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: i === said - 1 || sting ? 1 : .6, y: 0 }} transition={spring.bouncy}><b>{TEACHERS[who].name}</b>{line}</motion.p>)}</div>
      {sting && <motion.p className="sting" initial={{ scale: 3, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -6 }} transition={spring.bouncy}>{skit.sting}</motion.p>}
      <div className="duo" aria-hidden>{cast.slice(0, 2).map((k, i) => <motion.span key={k}
        animate={reduce || !active || paused ? {} : speaker === k ? { y: [0, -16, 0], rotate: i ? [3, -6, 3] : [-3, 6, -3] } : sting ? { rotate: i ? [0, 360] : [0, -360], y: [0, -40, 0] } : { y: 0, rotate: 0 }}
        transition={speaker === k ? { duration: .45, repeat: Infinity } : { duration: .7 }}><Bo kind={k} state={sting ? 'celebrating' : speaker === k ? 'happy' : 'idle'} size={speaker === k ? 128 : 100} animated={active} /></motion.span>)}</div>
    </div>
  </ClipFrame>;
}
