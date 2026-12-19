import type { Step } from './generator';
export type Answer = number | string | string[] | null;
export interface Verdict { ok: boolean; why: string; reqs?: boolean[] }
const test = (rule: string, text: string) => new RegExp(rule, 'im').test(text);
/** Checks a step. Choice-like steps use stored answers; write/project steps run rules (E3). The 2s/64MB sandbox is a server concern. */
export function evaluate(step: Step, a: Answer): Verdict {
  switch (step.type) {
    case 'concept': return { ok: true, why: '' };
    case 'choice': case 'predict': return a === step.answer ? { ok: true, why: step.explain } : { ok: false, why: `${(step.why && typeof a === 'number' && step.why[a]) || 'Not quite.'} ${step.explain}`.trim() };
    case 'reorder': { const arr = (a as string[]) ?? []; const ok = arr.length === step.lines.length && arr.every((l, i) => l === step.lines[i]); const firstWrong = arr.findIndex((l, i) => l !== step.lines[i]); return { ok, why: ok ? step.explain : `Line ${firstWrong + 1} is not in the right place yet. ${step.explain}` }; }
    case 'fill': return a === step.answer ? { ok: true, why: step.explain } : { ok: false, why: `That word does not fit the gap. ${step.explain}` };
    case 'bug': return a === step.bug ? { ok: true, why: step.explain } : { ok: false, why: `That line is fine. ${step.explain}` };
    case 'write': { const t = String(a ?? ''); const miss = step.accept.findIndex(r => !test(r, t)); return miss < 0 ? { ok: true, why: step.explain } : { ok: false, why: `Your code is missing something we look for. ${step.explain}` }; }
    case 'project': { const t = String(a ?? ''); const reqs = step.requirements.map(r => test(r.rule, t)); const bad = step.requirements.find((_, i) => !reqs[i]); return { ok: reqs.every(Boolean), reqs, why: bad ? `Still missing: ${bad.text.toLowerCase()}.` : step.explain }; }
  }
}
export const liveReqs = (step: Extract<Step, { type: 'project' }>, text: string) => step.requirements.map(r => test(r.rule, text));
export const hintFor = (s: Step) => s.type === 'choice' || s.type === 'predict' ? 'Cross out the options that do not fit the prompt, then pick from the rest.' : s.type === 'reorder' ? 'Which line has to happen first? Start there.' : s.type === 'fill' ? 'Read the whole sentence aloud, then try each word.' : s.type === 'bug' ? 'Read each line as if you were the computer. Which one cannot run?' : s.type === 'write' ? 'Start with the smallest line that does the job.' : s.type === 'project' ? 'Take one requirement at a time.' : '';
