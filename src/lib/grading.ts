import type { Question } from '../types';
import { compareTailo } from './tailo';

export interface GradeSummary {
  soundCorrect: number;
  soundTotal: number;
  shapeCorrect: number;
  shapeTotal: number;
  wrong: Question[];
  unanswered: Question[];
  reviewedCorrectIds: string[];
}

export function gradeAnswers(
  questions: Question[],
  answers: Record<string, string>,
  activeWrongIds: Set<string>,
): GradeSummary {
  let soundCorrect = 0;
  let soundTotal = 0;
  let shapeCorrect = 0;
  let shapeTotal = 0;
  const wrong: Question[] = [];
  const unanswered: Question[] = [];
  const reviewedCorrectIds: string[] = [];

  for (const q of questions) {
    if (q.type === 'sound') soundTotal += 1;
    else shapeTotal += 1;

    const given = answers[q.id];
    if (!given || !given.trim()) {
      unanswered.push(q);
      continue;
    }

    const ok =
      q.type === 'sound'
        ? compareTailo(given, q.answer)
        : given.trim() === q.answer.trim();

    if (ok) {
      if (q.type === 'sound') soundCorrect += 1;
      else shapeCorrect += 1;
      if (activeWrongIds.has(q.id)) {
        reviewedCorrectIds.push(q.id);
      }
    } else {
      wrong.push(q);
    }
  }

  return {
    soundCorrect,
    soundTotal,
    shapeCorrect,
    shapeTotal,
    wrong,
    unanswered,
    reviewedCorrectIds,
  };
}
