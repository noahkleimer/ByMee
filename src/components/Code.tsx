import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReduce } from '../motion/hooks';

const KW = new Set('def class return if elif else for while in not and or import from as try except finally with lambda pass break continue let const var function new this async await true false null none True False None print fn mut impl struct enum match use pub select where insert update delete create table values'.split(' '));
/** Tiny, language-agnostic highlighter (B8 colours). Not a parser. */
export function highlight(line: string): (string | JSX.Element)[] {
  const out: (string | JSX.Element)[] = []; const re = /(#.*$|\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|([+\-*/=<>!&|%]+)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [t, cm, st, nu, fn, id, op] = m;
    out.push(cm ? <span key={k++} className="cm">{t}</span> : st ? <span key={k++} className="st">{t}</span> : nu ? <span key={k++} className="nu">{t}</span> : fn ? <span key={k++} className={KW.has(fn) ? 'kw' : 'fn'}>{t}</span> : id ? (KW.has(id) ? <span key={k++} className="kw">{t}</span> : t) : <span key={k++} className="op">{t}</span>);
    last = m.index + t.length;
  }
  if (last < line.length) out.push(line.slice(last)); return out;
}
export function CodeBlock({ code, lang = 'code', reveal = true, children }: { code: string; lang?: string; reveal?: boolean; children?: (line: string, i: number) => JSX.Element | null }) {
  const reduce = useReduce(); const lines = code.split('\n');
  return <div className="codeblock"><div className="bar" aria-hidden><i /><i /><i /><span>{lang}</span></div>
    <pre><code>{lines.map((l, i) => children?.(l, i) ?? <motion.div key={i} initial={reveal && !reduce ? { opacity: 0, x: -6 } : false} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .06 }}><span className="ln" aria-hidden>{i + 1}</span>{highlight(l)}{'\n'.length ? '' : ''}</motion.div>)}</code></pre></div>;
}
/** Inline code helper for body text. */
export const Inline = ({ children }: { children: string }) => <code className="inline">{children}</code>;

export type ConsoleLine = { kind?: 'out' | 'err' | 'warn'; text: string };
/** Console panel (C9): typewriter at 12ms/char, capped at 0.8s total. */
export function ConsolePanel({ lines, status = 'idle', running, onRun, onClear, placeholder, flip }: { lines: ConsoleLine[]; status?: 'idle' | 'ok' | 'err'; running?: boolean; onRun?: () => void; onClear?: () => void; placeholder?: string; flip?: boolean }) {
  const reduce = useReduce(); const full = lines.map(l => l.text).join('\n'); const [n, setN] = useState(0);
  useEffect(() => { if (reduce || !full) { setN(full.length); return; } setN(0); const step = Math.min(12, 800 / Math.max(1, full.length)); let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= full.length) clearInterval(id); }, step); return () => clearInterval(id); }, [full, reduce]);
  let shown = n; const parts = lines.map(l => { const t = l.text.slice(0, Math.max(0, shown)); shown -= l.text.length + 1; return { ...l, t }; });
  return <motion.div className="console" role="region" aria-label="Output" animate={flip ? { rotateX: [90, 0] } : {}} transition={{ duration: .4 }} style={{ transformPerspective: 800 }}>
    <header><span className="caption">Output</span><span className={`dot ${status === 'ok' ? 'ok' : status === 'err' ? 'err' : ''}`} aria-label={status} /><span style={{ flex: 1 }} />
      {onClear && <button className="btn-icon" onClick={onClear} style={{ width: 28, height: 28, color: '#9C99BF' }} aria-label="Clear output">×</button>}
      {onRun && <button className="btn btn-primary" style={{ height: 32, padding: '0 14px', fontSize: 14 }} onClick={onRun} disabled={running}>{running ? <span className="dots"><i /><i /><i /></span> : 'Run'}</button>}</header>
    <pre aria-live="polite">{lines.length ? parts.map((l, i) => <div key={i} className={l.kind === 'err' ? 'err' : l.kind === 'warn' ? 'warn' : ''}>{l.t}</div>) : <span style={{ color: '#6B6891' }}>{placeholder ?? 'Nothing yet.'}</span>}</pre></motion.div>;
}
