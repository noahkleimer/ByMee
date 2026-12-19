import type { GeneratorProvider, PathNode, Step, Unit } from './types';
import { stubProvider } from './stub';
/**
 * Static provider: reads pre-built lesson files from /lessons/<topic>/ (served by Netlify, no server).
 * index.json holds the path; each lesson is its own file <id>.json. Unknown topics fall back to the offline stub.
 */
export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '');
async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return null;
    if (!(r.headers.get('content-type') || '').includes('json')) return null; // SPA redirect returns HTML for missing files
    return (await r.json()) as T;
  } catch { return null; }
}
export const staticProvider: GeneratorProvider = {
  name: 'static-files',
  async generatePath(topic, profile) {
    const idx = await getJson<{ units: Unit[] }>(`/lessons/${slugify(topic)}/index.json`);
    return idx?.units?.length ? idx.units : stubProvider.generatePath(topic, profile);
  },
  async generateNode(topic, node: PathNode, profile, avoid): Promise<Step[]> {
    const slug = node.id.split('-')[0];
    if (node.id.includes('-')) { const f = await getJson<{ steps: Step[] }>(`/lessons/${slug}/${node.id}.json`); if (f?.steps?.length) return f.steps; }
    return stubProvider.generateNode(topic, node, profile, avoid);
  },
};
