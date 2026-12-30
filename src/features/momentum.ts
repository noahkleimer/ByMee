// The loops that pull you back: daily goal, double-XP window and a weekly league.
// Everything is computed from your own practice. There are no invented rivals.
export const BOOST_MS = 10 * 60 * 1000;
export const GOALS = [10, 20, 30, 50];
export const LEAGUES = [
  { name: 'Bronze', min: 0, color: '#D98A45' }, { name: 'Silver', min: 100, color: '#C3D0E8' },
  { name: 'Gold', min: 250, color: '#FFC93C' }, { name: 'Diamond', min: 500, color: '#45D6FF' },
];
export const leagueOf = (xp: number) => {
  let i = 0; while (i + 1 < LEAGUES.length && xp >= LEAGUES[i + 1].min) i++;
  return { ...LEAGUES[i], next: LEAGUES[i + 1] };
};
