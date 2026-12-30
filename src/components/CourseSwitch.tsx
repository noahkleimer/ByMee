import { useState } from 'react';
import { useStore } from '../features/store';
import { buildPath } from '../features/generator';
import { Segmented } from './ui';

export const COURSES = ['Swift', 'Rust'];
/** Switch between courses. Stars are stored per level id, so each course keeps its progress. */
export function CourseSwitch() {
  const s = useStore(); const [busy, setBusy] = useState(false);
  const pick = async (topic: string) => {
    if (topic === s.topic || busy) return; setBusy(true);
    try { s.setPath(topic, await buildPath(topic, s.profile), s.profile); }
    catch { s.toast('error', `Could not load the ${topic} course. Check your connection and try again.`); }
    finally { setBusy(false); }
  };
  return <Segmented id="course" value={s.topic} onChange={pick} options={COURSES.map(c => ({ value: c, label: c }))} />;
}
