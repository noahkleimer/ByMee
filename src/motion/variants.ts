/** Named motion variants (camelCase with state prefix). */
import { ease, spring, dur } from './motion';
export const pageEnter = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: dur.base, ease: ease.enter } }; // F3.1
export const listParent = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } }; // F3.2
export const listChild = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.enter } } };
export const wordReveal = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.enter } } }; // F3.3
export const cardRise = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: dur.base, ease: ease.enter } }; // F3.6
export const stepSlide = { initial: { x: 48, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: -48, opacity: 0 }, transition: { ...spring.gentle } }; // D5
export const modalPop = { initial: { opacity: 0, scale: .96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: .96 }, transition: { duration: dur.base, ease: ease.enter } };
export const sheetUp = { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: spring.sheet };
export const cardWrong = { shake: { x: [0, -8, 8, -6, 6, 0], transition: { duration: .4 } } };
export const boHappy = { hop: { y: [0, -18, 0], scaleY: [1, 1, .92, 1], transition: { duration: .48, ease: ease.bounce } } };
export const boOops = { shake: { x: [0, -4, 4, -4, 4, 0], transition: { duration: .36 } } };
export const boCelebrate = { jump: { y: [0, -28, 0], rotate: [0, 360], transition: { duration: .7 } } };
export const starReveal = (i: number) => ({ initial: { scale: .2, opacity: 0 }, animate: { scale: [.2, 1.15, 1], opacity: 1 }, transition: { delay: .15 * i, duration: .36, ease: ease.bounce } }); // F5.14
