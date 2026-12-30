import type { Question, WrongWordEntry } from '../types';

const INTERVAL_DAYS = [1, 3, 7];

function addDays(base: Date, days: number): string {
  const next = new Date(base.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function recordWrongAttempt(
  book: WrongWordEntry[],
  questionId: string,
  now: Date = new Date(),
): WrongWordEntry[] {
  const iso = now.toISOString();
  const nextReviewAt = addDays(now, INTERVAL_DAYS[0]);
  const exists = book.find((e) => e.questionId === questionId);
  if (exists) {
    return book.map((e) =>
      e.questionId === questionId
        ? {
            ...e,
            wrongCount: e.wrongCount + 1,
            consecutiveCorrect: 0,
            lastWrongAt: iso,
            nextReviewAt,
            status: 'active',
          }
        : e,
    );
  }
  return [
    ...book,
    {
      questionId,
      wrongCount: 1,
      consecutiveCorrect: 0,
      lastWrongAt: iso,
      nextReviewAt,
      status: 'active',
    },
  ];
}

export function recordCorrectReview(
  book: WrongWordEntry[],
  questionId: string,
  now: Date = new Date(),
): WrongWordEntry[] {
  return book.map((e) => {
    if (e.questionId !== questionId) return e;
    const nextStreak = e.consecutiveCorrect + 1;
    if (nextStreak >= 3) {
      return {
        ...e,
        consecutiveCorrect: nextStreak,
        status: 'mastered',
        nextReviewAt: addDays(now, 30),
      };
    }
    const interval = INTERVAL_DAYS[Math.min(nextStreak, INTERVAL_DAYS.length - 1)];
    return {
      ...e,
      consecutiveCorrect: nextStreak,
      status: 'active',
      nextReviewAt: addDays(now, interval),
    };
  });
}

export function getDueWrongWords(book: WrongWordEntry[], now: Date = new Date()): WrongWordEntry[] {
  const nowMs = now.getTime();
  return book
    .filter((e) => e.status === 'active' && new Date(e.nextReviewAt).getTime() <= nowMs)
    .sort((a, b) => b.wrongCount - a.wrongCount);
}

/** 自由練習時提高待攻克錯字與到期錯字的抽中機率 */
export function getPracticeFocus(book: WrongWordEntry[], now: Date = new Date()): Map<string, number> {
  const nowMs = now.getTime();
  const weights = new Map<string, number>();
  for (const e of book) {
    if (e.status !== 'active') continue;
    const due = new Date(e.nextReviewAt).getTime() <= nowMs;
    weights.set(e.questionId, (due ? 4 : 2) + Math.min(4, e.wrongCount));
  }
  return weights;
}

export function pickWeighted<T extends { id: string }>(
  pool: T[],
  count: number,
  focus?: Map<string, number>,
): T[] {
  if (!focus || focus.size === 0) {
    const arr = [...pool];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, count);
  }
  const focused: T[] = [];
  const rest: T[] = [];
  for (const q of pool) {
    if (focus.has(q.id)) focused.push(q);
    else rest.push(q);
  }
  focused.sort((a, b) => (focus.get(b.id) ?? 1) - (focus.get(a.id) ?? 1));
  const shuffle = <X,>(items: X[]) => {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const focusCap = Math.min(focused.length, Math.max(1, Math.round(count * 0.4)));
  const picked = [...focused.slice(0, focusCap), ...shuffle(rest).slice(0, Math.max(0, count - focusCap))];
  return shuffle(picked).slice(0, count);
}

export function isQuestionRight(q: Question, ans: string): boolean {
  if (q.type === 'shape') return ans.trim() === q.answer.trim();
  return ans.trim().toLowerCase() === q.answer.trim().toLowerCase();
}
