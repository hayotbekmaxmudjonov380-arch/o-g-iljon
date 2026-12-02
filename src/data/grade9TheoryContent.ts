import type { TheoryBlock } from './grade7TheoryContent';
import { GRADE_9_THEORY_BOB_1_2 } from './grade9TheoryBob1_2';
import { GRADE_9_THEORY_BOB_3_4 } from './grade9TheoryBob3_4';

export const GRADE_9_THEORY_CONTENT: Record<string, TheoryBlock[]> = {
  ...GRADE_9_THEORY_BOB_1_2,
  ...GRADE_9_THEORY_BOB_3_4,
};
