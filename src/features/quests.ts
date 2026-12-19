import { useStore, weekKey } from './store';
type S = ReturnType<typeof useStore.getState>;
export interface Quest { id: string; label: string; progress: number; target: number; gems: number; claimed: boolean }
export const questList = (s: Pick<S, 'daily' | 'weekNodes'>): Quest[] => {
  const c = s.daily.claimed;
  return [
    { id: 'q-node', label: 'Finish 1 node', progress: s.daily.nodes, target: 1, gems: 5, claimed: c.includes('q-node') },
    { id: 'q-xp', label: 'Earn 20 XP', progress: s.daily.xp, target: 20, gems: 5, claimed: c.includes('q-xp') },
    { id: 'q-right', label: 'Answer 5 steps correctly', progress: s.daily.correct, target: 5, gems: 5, claimed: c.includes('q-right') },
  ];
};
export const claimable = (s: Pick<S, 'daily' | 'weekNodes'>) => questList(s).filter(q => q.progress >= q.target && !q.claimed).length;
export const weeklyProgress = (s: Pick<S, 'weekNodes' | 'week'>) => (s.week === weekKey() ? s.weekNodes : 0);
