export type NodeType = 'lesson' | 'bug' | 'project' | 'boss';
export type Step =
  | { type: 'concept'; title: string; body: string; code?: string; lang?: string }
  | { type: 'choice'; prompt: string; options: string[]; answer: number; explain: string; why?: string[] }
  | { type: 'reorder'; prompt: string; lines: string[]; explain: string }          // lines are in correct order
  | { type: 'fill'; prompt: string; before: string; after: string; tokens: string[]; answer: string; explain: string }
  | { type: 'predict'; prompt: string; code: string; options: string[]; answer: number; explain: string; why?: string[] }
  | { type: 'write'; prompt: string; starter: string; accept: string[]; explain: string; output?: string }
  | { type: 'bug'; prompt: string; lines: string[]; bug: number; explain: string }
  | { type: 'project'; prompt: string; starter: string; requirements: { text: string; rule: string }[]; explain: string };
export interface PathNode { id: string; title: string; type: NodeType; steps?: Step[] }
export interface Unit { id: string; title: string; theme: number; nodes: PathNode[] }
export interface LearnerProfile { level: string; goal: string; minutes: string; build: string; known: string; style: string; target: string }
export interface GeneratorProvider {
  name: string;
  generatePath(topic: string, profile: Partial<LearnerProfile>): Promise<Unit[]>;
  generateNode(topic: string, node: PathNode, profile: Partial<LearnerProfile>, avoid: Set<string>): Promise<Step[]>;
}
