/**
 * OFFLINE STUB GENERATOR.
 * ByMe never hardcodes lessons: real content comes from a GeneratorProvider (see remote.ts).
 * This stub exists only so the app is usable without a backend. It builds *topic-agnostic practice
 * scaffolding* (reading, tracing, debugging habits) from seeded patterns and interpolates the learner's topic.
 * Swap it by setting VITE_GENERATOR_URL (see README).
 */
import type { GeneratorProvider, NodeType, PathNode, Step, Unit } from './types';
import { validateStep, promptOf } from './validator';

let seedState = 1;
const rnd = () => { seedState = (seedState * 1664525 + 1013904223) % 4294967296; return seedState / 4294967296; };
const seedFrom = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); seedState = h >>> 0 || 1; };
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const withAnswer = (right: string, wrong: string[]) => { const o = shuffle([right, ...wrong]); return { options: o, answer: o.indexOf(right) }; };

const unitNames = ['First steps', 'Building blocks', 'Making decisions', 'Repeating work', 'Organising code', 'Putting it together', 'Going further', 'Real-world habits'];
const nodeTitles = ['Read it first', 'Trace it', 'Name things', 'Find the bug', 'Change one thing', 'Small build', 'Check your work', 'Boss: show what you know'];

const makers: Array<(t: string) => Step> = [
  t => { const { options, answer } = withAnswer('Read the error message, then find the line it points to', ['Delete everything and start again', 'Change random lines until it runs', 'Ignore it and add more code']);
    return { type: 'choice', prompt: `Your ${t} program stops with an error. What is the best first move?`, options, answer, explain: 'Error messages say what broke and where. Start there before changing anything.', why: [] }; },
  t => { const { options, answer } = withAnswer('A name that says what the value is for', ['A single letter chosen at random', 'A name copied from another project', 'The longest name you can think of']);
    return { type: 'choice', prompt: `When writing ${t}, which kind of name helps the next reader most?`, options, answer, explain: 'Clear names turn code into something you can read like a sentence.' }; },
  t => ({ type: 'reorder', prompt: `Put the steps in a sensible order for solving a small ${t} task.`, lines: ['Say the goal in one sentence', 'Write the smallest version that could work', 'Run it and read what happens', 'Fix one thing at a time', 'Tidy the names and remove leftovers'], explain: 'Small steps with a run in between keep you in control.' }),
  t => ({ type: 'reorder', prompt: `Order the habit loop you use when practicing ${t}.`, lines: ['Predict what the code will do', 'Run it', 'Compare the result with your prediction', 'Explain the difference out loud'], explain: 'Predicting first makes every run teach you something.' }),
  t => ({ type: 'fill', prompt: `Complete the sentence about learning ${t}.`, before: 'Small, frequent practice beats', after: 'long sessions that you skip.', tokens: ['rare', 'daily', 'perfect'], answer: 'rare', explain: 'Frequent short practice builds memory better than rare marathons.' }),
  t => { const { options, answer } = withAnswer('Run the code in small pieces and check each one', ['Write the whole program before running anything', 'Never run it until it is finished', 'Only run it on the last day']);
    return { type: 'predict', prompt: `Which workflow finds mistakes fastest in ${t}?`, code: `# ${t}\n# step 1 -> run\n# step 2 -> run\n# step 3 -> run`, options, answer, explain: 'Short feedback loops show you the exact step where things went wrong.' }; },
  t => ({ type: 'write', prompt: `Write one line of ${t} that prints or shows your name.`, starter: `// your ${t} line here\n`, accept: ['\\S{3,}'], explain: 'Any real attempt counts here. The AI generator will check this against the real language.' }),
  t => ({ type: 'bug', prompt: `One line in this ${t} plan has a problem. Tap it.`, lines: ['goal = "greet the user"', 'run the program', 'goal = "greet the user" + undefined_thing', 'show the result'], bug: 2, explain: 'It uses something that was never defined, so the line cannot work.' }),
  t => ({ type: 'project', prompt: `Mini project: write a short plan for your first ${t} build.`, starter: '// goal:\n// first step:\n// how I will check it:\n', requirements: [{ text: 'States a goal', rule: 'goal:\\s*\\S+' }, { text: 'States a first step', rule: 'first step:\\s*\\S+' }, { text: 'States how you will check it', rule: 'check it:\\s*\\S+' }], explain: 'A goal, a first step, and a check make any project small enough to start.' }),
];
const byType: Record<NodeType, number[]> = { lesson: [0, 1, 2, 3, 4, 5, 6], bug: [7, 0, 5], project: [8, 6], boss: [0, 1, 5, 2, 4, 3] };

export const stubProvider: GeneratorProvider = {
  name: 'offline-stub',
  async generatePath(topic, _profile) {
    seedFrom(topic.toLowerCase());
    const count = 3;
    return Array.from({ length: count }, (_, u): Unit => {
      const n = 4 + Math.floor(rnd() * 3);
      const nodes: PathNode[] = Array.from({ length: n }, (_, i) => {
        const type: NodeType = i === n - 1 ? 'boss' : i === n - 2 && u > 0 ? 'project' : i % 3 === 2 ? 'bug' : 'lesson';
        return { id: `u${u}n${i}`, title: nodeTitles[(u * 3 + i) % nodeTitles.length], type };
      });
      return { id: `u${u}`, title: `${unitNames[u % unitNames.length]}`, theme: u % 6, nodes };
    });
  },
  async generateNode(topic, node, _profile, avoid) {
    seedFrom(topic + node.id + Date.now() % 1000);
    const steps: Step[] = [{ type: 'concept', title: `${node.title}`, body: `Today's practice is about ${topic}. Read each step, try it, and use the feedback. Small tries count.`, code: undefined }];
    const pool = shuffle(byType[node.type]);
    for (const idx of pool) {
      const s = makers[idx](topic);
      if (validateStep(s) === null && !avoid.has(promptOf(s))) steps.push(s);
      if (steps.length >= (node.type === 'boss' ? 7 : 5)) break;
    }
    return steps;
  },
};
