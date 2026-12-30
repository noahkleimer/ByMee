// The jokes in the feed. Teachers open each clip, react to your answer and put on short skits.
import type { TeacherKind } from '../brand/Bo';

export const pick = <T,>(list: T[], seed: number) => list[Math.floor(seed * list.length) % list.length];

const OPENERS: Record<TeacherKind, string[]> = {
  penguin: ['I waddled all the way here. Pay attention.', 'No fish until we solve this one.', 'I cannot fly. But I can code. Priorities.'],
  owl: ['Hoo is ready to learn? Sorry. Had to.', 'I stayed up all night for this. I am an owl.', 'My wisdom is free. My puns cost extra.'],
  fox: ['Psst. Want a sneaky little code puzzle?', 'I did not steal this code. I borrowed it.', 'Quick like a fox. No pressure.'],
  octopus: ['I typed this with eight arms. Sorry in advance.', 'Eight arms and still one semicolon short.', 'Hold on, let me put down seven coffees.'],
  robot: ['Beep. Initiating fun. Fun loaded at 3 percent.', 'I have read the manual. All of it. Help.', 'Human detected. Deploying puzzle.'],
  cat: ['I was napping on the keyboard. Look what happened.', 'Solve this. Then feed me.', 'I knocked a bracket off the table. Oops.'],
};
const TYPE_OPENERS: Record<string, string[]> = {
  predict: ['Be the compiler. Be very serious.', 'No running the code. Use your brain. I know.'],
  bug: ['Someone broke this. It was not me. Probably.', 'This code worked yesterday. Suspicious.'],
  choice: ['Pop quiz. No actual pop involved.', 'Four answers walk into a bar.'],
  fill: ['A gap! Nature hates those.', 'Something is missing. Like my motivation on Mondays.'],
  concept: ['Story time. With fewer dragons.', 'Lean in. This one is a good one.'],
};
export const opener = (kind: TeacherKind, type: string, seed: number) => pick([...OPENERS[kind], ...(TYPE_OPENERS[type] ?? [])], seed);

export const NAGS = ['Take your time. I have all winter.', 'The answers are not getting any shorter.', 'You can tap one. They do not bite.', 'I am not judging. The robot is judging.'];
export const YES_WORDS = ['Yes!', 'Nailed it!', 'Big brain!', 'Chef’s kiss!', 'Ship it!', 'Too easy?'];
export const NO_WORDS = ['Nope', 'Bonk!', 'Oof', 'Plot twist!', 'Yikes', 'So close'];
export const YES_LINES = ['Who are you and why are you so good?', 'The compiler just shed a happy tear.', 'Frame it. Hang it on the wall.', 'I would high five you, but, flippers.', 'Your future self says thanks.', 'Calm down, you are making the robot jealous.'];
export const NO_LINES = ['The bug wins this round. Only this round.', 'Relax. My first program printed my password.', 'Confident and wrong. A true developer.', 'We do not talk about that one.', 'Good news: it will come back for revenge.', 'Even the compiler says: aww.'];
export const TIP_OUTROS = ['Now pretend you knew that already.', 'Screenshot that with your eyes.', 'That was the whole lecture. You are welcome.', 'There will be a test. It is the next swipe.'];

export interface Skit { id: string; title: string; lines: [TeacherKind, string][]; sting: string }
export const SKITS: Skit[] = [
  { id: 'skit-bug', title: 'The one bug', lines: [['penguin', 'I fixed the bug!'], ['cat', 'Which one?'], ['penguin', 'There is more than one?'], ['cat', 'There are now.']], sting: 'ba dum tss' },
  { id: 'skit-works', title: 'It works?', lines: [['robot', 'The code does not work.'], ['fox', 'Why?'], ['robot', 'Unknown.'], ['robot', 'Now it works.'], ['fox', 'Why?'], ['robot', 'Also unknown.']], sting: 'do not touch it' },
  { id: 'skit-light', title: 'Dark mode', lines: [['owl', 'Why do coders love dark mode?'], ['penguin', 'It looks cool?'], ['owl', 'Because light attracts bugs.'], ['penguin', 'I am leaving.']], sting: 'ba dum tss' },
  { id: 'skit-arms', title: 'Eight arms', lines: [['octopus', 'I can type eight files at once.'], ['owl', 'Do any of them compile?'], ['octopus', 'You ask very hurtful questions.']], sting: 'emotional damage' },
  { id: 'skit-comment', title: 'Comments', lines: [['fox', 'I wrote a comment to explain my code.'], ['cat', 'What does it say?'], ['fox', 'Good luck.']], sting: 'thanks, very helpful' },
  { id: 'skit-semicolon', title: 'Where is it', lines: [['robot', 'I searched for three hours.'], ['penguin', 'For what?'], ['robot', 'One missing bracket.'], ['penguin', 'Was it worth it?'], ['robot', 'I am a different robot now.']], sting: 'character development' },
  { id: 'skit-five', title: 'Five minutes', lines: [['cat', 'This fix takes five minutes.'], ['owl', 'You said that on Tuesday.'], ['cat', 'It is still the same five minutes.']], sting: 'time is a construct' },
  { id: 'skit-name', title: 'Naming things', lines: [['penguin', 'What do I call this variable?'], ['fox', 'Something clear.'], ['penguin', 'thing2_final_REAL'], ['fox', 'Get out of my repository.']], sting: 'ship it anyway' },
  { id: 'skit-restart', title: 'Tech support', lines: [['owl', 'Did you turn it off and on again?'], ['robot', 'I am the computer.'], ['owl', 'So that is a no?']], sting: 'awkward silence' },
  { id: 'skit-friday', title: 'Friday', lines: [['fox', 'I will deploy now.'], ['octopus', 'It is Friday evening.'], ['fox', 'What could go wrong?'], ['octopus', 'I am putting all eight arms in the air.']], sting: 'narrator: it went wrong' },
  { id: 'skit-rubber', title: 'Rubber duck', lines: [['cat', 'Explain your bug to me.'], ['penguin', 'So first the loop starts, then... oh. I see it.'], ['cat', 'I did nothing. Pay me in fish.']], sting: 'senior developer' },
  { id: 'skit-learn', title: 'One more', lines: [['octopus', 'Just one more swipe.'], ['owl', 'You said that forty swipes ago.'], ['octopus', 'And now I know loops.'], ['owl', 'Fair. Carry on.']], sting: 'worth it' },
];
