import { provider } from './remote';
import { validateStep, promptOf } from './validator';
import type { PathNode, Step } from './types';
export * from './types';
export { validateStep };
/** Generate steps for a node and drop any that fail the validator or repeat a question seen in the last 30 days (E1). */
export async function buildNode(topic: string, node: PathNode, profile: any, seen: Record<string, number>): Promise<Step[]> {
  const cutoff = Date.now() - 30 * 864e5;
  const avoid = new Set(Object.entries(seen).filter(([, t]) => t > cutoff).map(([k]) => k));
  let steps = await provider.generateNode(topic, node, profile, avoid);
  steps = steps.filter(s => validateStep(s) === null);
  if (!steps.length) throw new Error('No valid steps');
  return steps;
}
export const buildPath = (topic: string, profile: any) => provider.generatePath(topic, profile);
export { promptOf };
export const providerName = provider.name;
