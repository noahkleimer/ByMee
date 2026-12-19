export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const cx = (...a: Array<string | false | null | undefined>) => a.filter(Boolean).join(' ');
export const fmtMs = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const unitThemes = [
  ['#14B8A6', '#0F766E'], ['#3B82F6', '#1E40AF'], ['#FB923C', '#C2410C'],
  ['#22C55E', '#15803D'], ['#A855F7', '#6D28D9'], ['#F43F5E', '#BE123C'],
];
export const patterns = ['dots', 'waves', 'triangles'] as const;
