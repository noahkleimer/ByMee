import type { GeneratorProvider } from './types';
import { staticProvider } from './static';
/** Calls your own generation service. Expected endpoints are documented in README.md. */
const url = import.meta.env.VITE_GENERATOR_URL as string | undefined;
const remote: GeneratorProvider = {
  name: 'remote',
  async generatePath(topic, profile) {
    const r = await fetch(`${url}/path`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic, profile }) });
    if (!r.ok) throw new Error('generation failed'); return r.json();
  },
  async generateNode(topic, node, profile, avoid) {
    const r = await fetch(`${url}/node`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic, node, profile, avoid: [...avoid] }) });
    if (!r.ok) throw new Error('generation failed'); return r.json();
  },
};
export const provider: GeneratorProvider = url ? remote : staticProvider;
