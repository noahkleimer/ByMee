import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Bo } from '../brand/Bo';
import { Burst, StreakSplash } from '../components/Celebrate';
import { FeedVideo } from '../components/FeedVideo';
import { ChestArt, TIER_NAME, type ChestTier } from '../components/ChestArt';
import { CourseSwitch } from '../components/CourseSwitch';
import { Asset } from '../components/Icon';
import { BoostPill } from '../components/Momentum';
import { SideNav, TabBar } from '../components/Shell';
import { Button, EmptyState } from '../components/ui';
import { nextCard, type FeedCard } from '../features/feed';
import { ReminderCard } from '../features/retention/Reminders';
import { useStore, FEED_DAY } from '../features/store';
import { useReduce } from '../motion/hooks';
import { dayKey } from '../lib/util';

type Item = { key: number } & ({ kind: 'card'; card: FeedCard } | { kind: 'chest'; tier: ChestTier } | { kind: 'remind' });
const dropGap = () => 4 + Math.floor(Math.random() * 5);      // the next chest drops after 4 to 8 right answers
const dropTier = (): ChestTier => { const r = Math.random(); return r < .06 ? 'royal' : r < .3 ? 'steel' : 'wood'; };

function ChestSlide({ tier, active }: { tier: ChestTier; active: boolean }) {
  const [opened, setOpened] = useState(false); const openChest = useStore(s => s.openChest); const reduce = useReduce();
  return <div className="fcard fchest">
    <h2>A chest dropped</h2><p className="fbody">{TIER_NAME[tier]}</p>
    <motion.div animate={active && !opened && !reduce ? { y: [0, -16, 0], rotate: [0, -5, 5, 0] } : {}} transition={{ duration: 1.3, repeat: Infinity }}><ChestArt tier={tier} open={opened} size={240} /></motion.div>
    <Button variant="accent" lg disabled={opened} onClick={() => { setOpened(true); openChest('Feed drop', tier); }}>{opened ? 'Opened' : 'Open it'}</Button>
    {active && <Burst count={18} radius={170} size={11} shape="star" />}
  </div>;
}

export default function Feed() {
  const topic = useStore(s => s.topic), streak = useStore(s => s.streak);
  const n = useStore(s => s.feed.today.day === dayKey() ? s.feed.today.n : 0);
  const savedCount = useStore(s => s.feed.saved.length);
  const [all, setAll] = useState<FeedCard[] | null>(null); const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<'you' | 'saved'>('you'); const [items, setItems] = useState<Item[]>([]); const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null); const drag = useRef<number | null>(null); const shown = useRef<string[]>([]); const answered = useRef(new Set<number>());
  const seq = useRef(0); const toDrop = useRef(dropGap()); const pendingDrop = useRef(false); const asked = useRef(false); const activeRef = useRef(0); const since = useRef(Date.now());

  // The fifth card of the day secures the streak: show it off, then carry on swiping.
  const lastDay = useRef(streak.last); const [fire, setFire] = useState(false);
  useEffect(() => { if (streak.last === lastDay.current) return; lastDay.current = streak.last; const t = setTimeout(() => setFire(true), 1600); return () => clearTimeout(t); }, [streak.last]);

  const slug = topic.toLowerCase().replace(/[^a-z0-9]/g, '');
  useEffect(() => {
    let alive = true; setAll(null); setFailed(false);
    fetch(`/lessons/${slug}/feed.json`).then(r => r.ok ? r.json() : Promise.reject()).then(c => alive && setAll(c)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [slug]);

  const make = (): Item => {
    const s = useStore.getState(); const key = ++seq.current;
    if (pendingDrop.current) { pendingDrop.current = false; return { key, kind: 'chest', tier: dropTier() }; }
    if (!asked.current && s.ret.reminders === 'ask' && s.feed.correct >= 6) { asked.current = true; return { key, kind: 'remind' }; }
    const ui = s.path.findIndex(u => u.nodes.some(x => !(x.id in s.stars)));
    const card = nextCard(all!, s.feed, shown.current, Math.max(0, ui)); shown.current.push(card.id);
    return { key, kind: 'card', card };
  };
  // Start (and restart on course or tab change) with the first cards.
  useEffect(() => {
    if (!all) return; shown.current = []; answered.current = new Set(); activeRef.current = 0; setActive(0); since.current = Date.now();
    scroller.current?.scrollTo({ top: 0 });
    if (tab === 'saved') { const by = new Map(all.map(c => [c.id, c])); setItems(useStore.getState().feed.saved.flatMap(id => by.has(id) ? [{ key: ++seq.current, kind: 'card' as const, card: by.get(id)! }] : [])); return; }
    setItems([make(), make()]);
  }, [all, tab]);

  // Which card is on screen. Flicking past an unanswered question tells the feed you like that type less.
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const onScroll = () => {
      const i = Math.round(el.scrollTop / el.clientHeight); if (i === activeRef.current) return;
      const left = items[activeRef.current];
      if (left?.kind === 'card' && i > activeRef.current && !answered.current.has(left.key) && left.card.step.type !== 'concept' && Date.now() - since.current < 2000) useStore.getState().feedSkip(left.card.step.type);
      activeRef.current = i; since.current = Date.now(); setActive(i);
    };
    el.addEventListener('scroll', onScroll, { passive: true }); return () => el.removeEventListener('scroll', onScroll);
  }, [items]);
  // Endless: always keep one card ready below the one you see. It is picked late, so it reflects your last answer.
  useEffect(() => { if (tab === 'you' && all && items.length && active >= items.length - 2) setItems(x => [...x, make()]); }, [active, items.length]);

  const go = (i: number) => scroller.current?.scrollTo({ top: i * scroller.current.clientHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(activeRef.current + 1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(activeRef.current - 1); }
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);

  const onAnswered = (item: Item, at: number) => (ok: boolean, advance: boolean, after: number) => {
    answered.current.add(item.key);
    if (ok && tab === 'you' && --toDrop.current <= 0) { toDrop.current = dropGap(); pendingDrop.current = true; }
    if (advance) setTimeout(() => { if (activeRef.current === at && !useStore.getState().pendingChest && !document.querySelector('.streaksplash')) go(at + 1); }, after);
  };

  return <div className="feed">
    <SideNav />
    <main className="feedmain" id="main">
      <header className="ftop">
        <span className="fstat" aria-label={`${streak.count} day streak`}><Asset name="streak-flame" size={26} />{streak.count}</span>
        <div className="ftabs" role="tablist">
          <button role="tab" aria-selected={tab === 'you'} onClick={() => setTab('you')}>For you</button>
          <button role="tab" aria-selected={tab === 'saved'} onClick={() => setTab('saved')}>Saved{savedCount ? ` ${savedCount}` : ''}</button>
        </div>
        <CourseSwitch />
        <div className="fday" role="meter" aria-label="Cards toward today's streak" aria-valuemin={0} aria-valuemax={FEED_DAY} aria-valuenow={Math.min(n, FEED_DAY)}>{Array.from({ length: FEED_DAY }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</div>
        <BoostPill />
      </header>
      {failed ? <EmptyState art={<Bo state="oops" size={96} />} title="The feed did not load" body="Check your connection, or continue on your path." cta="Open my path" to="/learn" />
        : tab === 'saved' && all && !items.length ? <EmptyState art={<Bo state="idle" size={96} />} title="Nothing saved yet" body="Double tap a card in your feed to keep it here." cta="Open my path" to="/learn" />
          : <div className="fscroll" ref={scroller} tabIndex={0} aria-label="Lesson feed, swipe or use arrow keys"
            onPointerDown={e => { if (e.pointerType === 'mouse') drag.current = e.clientY; }}
            onPointerUp={e => { const d = drag.current === null ? 0 : drag.current - e.clientY; drag.current = null; if (Math.abs(d) > 60) go(activeRef.current + Math.sign(d)); }}>
            {items.map((it, i) => <section className="fslide" key={it.key} aria-hidden={i !== active} {...(i !== active ? { inert: '' } : {})}>
              {Math.abs(i - active) > 4 ? null : it.kind === 'card' ? <FeedVideo card={it.card} active={i === active} first={i === 0} onAnswered={onAnswered(it, i)} />
                : it.kind === 'chest' ? <ChestSlide tier={it.tier} active={i === active} />
                  : <div className="fcard"><div className="fbodywrap"><h2>Keep the streak going?</h2><ReminderCard /></div></div>}
            </section>)}
          </div>}
    </main>
    <TabBar />
    <AnimatePresence>{fire && <StreakSplash count={streak.count} onDone={() => setFire(false)} />}</AnimatePresence>
  </div>;
}
