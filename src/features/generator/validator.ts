import type { Step } from './types';
const nonEmpty = (s: unknown) => typeof s === 'string' && s.trim().length > 0;
/** Every generated step must pass this before it is shown (E1). Returns null when valid, else a reason. */
export function validateStep(s: Step): string | null {
  switch (s.type) {
    case 'concept': return nonEmpty(s.title) && nonEmpty(s.body) ? null : 'concept needs title and body';
    case 'choice': case 'predict':
      if (!nonEmpty(s.prompt) || s.options.length < 2) return 'needs a prompt and two options';
      if (new Set(s.options).size !== s.options.length) return 'duplicate options';
      return s.answer >= 0 && s.answer < s.options.length && nonEmpty(s.explain) ? null : 'bad answer index';
    case 'reorder': return s.lines.length >= 3 && new Set(s.lines).size === s.lines.length ? null : 'reorder needs 3+ unique lines';
    case 'fill': return s.tokens.includes(s.answer) && s.tokens.length >= 2 ? null : 'answer must be a token';
    case 'write': try { s.accept.forEach(r => new RegExp(r)); return s.accept.length ? null : 'no accept rules'; } catch { return 'invalid rule'; }
    case 'bug': return s.bug >= 0 && s.bug < s.lines.length ? null : 'bug index out of range';
    case 'project': try { s.requirements.forEach(r => new RegExp(r.rule)); return s.requirements.length ? null : 'no requirements'; } catch { return 'invalid rule'; }
  }
}
export const promptOf = (s: Step) => ('prompt' in s ? s.prompt : s.type === 'concept' ? s.title : '');
