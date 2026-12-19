/** Motion tokens (F2). Springs for things the user touches; easings for system motion. */
import type { Transition } from 'framer-motion';
export const dur = { instant: .08, fast: .16, base: .24, slow: .36, deliberate: .6, celebrate: 1.2 } as const;
export const ease = {
  standard: [0.2, 0, 0, 1], enter: [0, 0, 0.2, 1], exit: [0.4, 0, 1, 1],
  emphasized: [0.2, 0, 0, 1.2], bounce: [0.34, 1.56, 0.64, 1],
} as const;
export const spring: Record<'snappy'|'gentle'|'bouncy'|'sheet'|'settle', Transition> = {
  snappy: { type: 'spring', stiffness: 500, damping: 30, mass: 1 },
  gentle: { type: 'spring', stiffness: 180, damping: 22, mass: 1 },
  bouncy: { type: 'spring', stiffness: 300, damping: 14, mass: 0.9 },
  sheet: { type: 'spring', stiffness: 300, damping: 32, mass: 1 },
  settle: { type: 'spring', stiffness: 220, damping: 28, mass: 1.1 },
};
export const t = {
  base: { duration: dur.base, ease: ease.enter } as Transition,
  fast: { duration: dur.fast, ease: ease.standard } as Transition,
  slow: { duration: dur.slow, ease: ease.standard } as Transition,
};
import { motion } from 'framer-motion';
import type { ComponentType } from 'react';
/** motion.path with loose typing (pathLength targets trip framer-motion's SVG prop types). */
export const MPath = motion.path as unknown as ComponentType<any>;
