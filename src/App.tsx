import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useStore } from './features/store';
import { useReduce } from './motion/hooks';
import { Shell } from './components/Shell';
import { Toasts } from './components/ui';
import { ChestOverlay } from './components/Chest';
import { ReminderEngine } from './features/retention/Reminders';
import { FlyProvider } from './components/Fly';
import { Mark, Wordmark } from './brand/Logo';
import { claimable } from './features/quests';
import Feed from './pages/Feed'; import Landing from './pages/Landing'; import Auth from './pages/Auth'; import Onboarding from './pages/Onboarding';
import Learn from './pages/Learn'; import Lesson from './pages/Lesson'; import Results from './pages/Results'; import Review from './pages/Review';
import Quests from './pages/Quests'; import Profile from './pages/Profile'; import Settings from './pages/Settings'; import Shop from './pages/Shop';
import Events from './pages/Events'; import NotFound from './pages/NotFound'; import DevComponents from './pages/DevComponents';
import { Icon } from './components/Icon';

const pageNames: Record<string, string> = { '/': 'Welcome', '/learn': 'Learn', '/feed': 'Feed', '/quests': 'Quests', '/profile': 'Profile', '/shop': 'Shop', '/settings': 'Settings', '/super': 'Super', '/review': 'Review', '/events': 'Events', '/onboarding': 'Onboarding', '/auth': 'Sign in' };

function Guard({ children }: { children: JSX.Element }) {
  const user = useStore(s => s.user), onboarded = useStore(s => s.onboarded);
  if (!user) return <Navigate to="/" replace />;
  if (!onboarded) return <Navigate to="/onboarding" replace />;
  return children;
}

/** Like a feed app: once you are set up, ByMe opens straight into content. */
function Home() { const ready = useStore(s => !!s.user && s.onboarded); return ready ? <Navigate to="/feed" replace /> : <Landing />; }

/** Theme, motion attr, tab title (A8), favicon swap (A8), offline banner (F6.10), scroll progress (F5.34), splash (F6.1). */
function Effects() {
  const s = useStore(); const loc = useLocation(); const reduce = useReduce();
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.setAttribute('data-theme', s.theme === 'system' ? (mq.matches ? 'dark' : 'light') : s.theme);
    apply(); mq.addEventListener('change', apply); return () => mq.removeEventListener('change', apply);
  }, [s.theme]);
  useEffect(() => { document.documentElement.setAttribute('data-motion', s.motion === 'on' ? 'reduce' : s.motion === 'off' ? 'full' : 'auto'); }, [s.motion]);
  const ready = (s.pendingChest ? 1 : 0) + claimable(s);
  useEffect(() => {
    const p = loc.pathname.startsWith('/lesson') ? 'Lesson' : pageNames[loc.pathname] ?? 'ByMe';
    document.title = `${ready ? `(${ready}) ` : ''}ByMe · ${p}`;
    const l = document.querySelector<HTMLLinkElement>('link[rel="icon"]'); if (l) l.href = ready ? '/assets/brand/byme-favicon-alert.svg' : '/assets/brand/byme-favicon.svg';
  }, [loc.pathname, ready]);
  return null;
}
function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine); const [showOk, setShowOk] = useState(false);
  useEffect(() => { const on = () => { setOnline(true); setShowOk(true); setTimeout(() => setShowOk(false), 1200); }; const off = () => setOnline(false); addEventListener('online', on); addEventListener('offline', off); return () => { removeEventListener('online', on); removeEventListener('offline', off); }; }, []);
  return <AnimatePresence>{(!online || showOk) && <motion.div role="status" className={'offline' + (online ? ' ok' : '')} initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: .32 }}>
    <Icon name="wifi" size={18} style={{ verticalAlign: -3, marginRight: 8 }} />{online ? 'Back online. Syncing your progress.' : "You're offline. Your progress is saved and will sync when you reconnect."}</motion.div>}</AnimatePresence>;
}
function ScrollBar() { const { scrollYProgress } = useScroll(); const x = useSpring(scrollYProgress, { stiffness: 1000, damping: 100 }); return <motion.div className="scrollbar" style={{ scaleX: x, width: '100%' }} aria-hidden />; }

function Splash({ onDone }: { onDone: () => void }) {
  const first = !sessionStorage.getItem('byme-splash') && !localStorage.getItem('byme-seen');
  useEffect(() => { const t = setTimeout(() => { sessionStorage.setItem('byme-splash', '1'); localStorage.setItem('byme-seen', '1'); onDone(); }, first ? 1900 : 600); return () => clearTimeout(t); }, []);
  return <motion.div className="splash" exit={{ opacity: 0 }} transition={{ duration: .36 }} style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'var(--bm-canvas)', display: 'grid', placeItems: 'center' }} role="status" aria-label="Loading ByMe">
    <div style={{ display: 'grid', placeItems: 'center', gap: 12 }}>
      {first ? <Mark size={120} animate /> : <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: .6 }}><Mark size={96} /></motion.div>}
      {first && <Wordmark size={44} animate />}</div></motion.div>;
}

export default function App() {
  const [splash, setSplash] = useState(true); const reduce = useReduce(); const loc = useLocation(); const motionMode = useStore(s => s.motion);
  return <MotionConfig reducedMotion={motionMode === 'on' ? 'always' : motionMode === 'off' ? 'never' : 'user'}><FlyProvider>
    <a href="#main" className="sr-only">Skip to content</a>
    <Effects /><ReminderEngine /><OfflineBanner /><ScrollBar />
    <AnimatePresence>{splash && <Splash key="splash" onDone={() => setSplash(false)} />}</AnimatePresence>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/feed" element={<Guard><Feed /></Guard>} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/lesson/:nodeId" element={<Guard><Lesson /></Guard>} />
      <Route path="/results" element={<Guard><Results /></Guard>} />
      <Route element={<Guard><Shell /></Guard>}>
        <Route path="/learn" element={<Learn />} /><Route path="/quests" element={<Quests />} /><Route path="/profile" element={<Profile />} />
        <Route path="/shop" element={<Shop />} /><Route path="/settings" element={<Settings />} /><Route path="/super" element={<Navigate to="/learn" replace />} />
        <Route path="/review" element={<Review />} /><Route path="/events" element={<Events />} />
      </Route>
      <Route path="/dev/components" element={<DevComponents />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <ChestOverlay /><Toasts />
  </FlyProvider></MotionConfig>;
}
