import type { LevelScope, Question, QuestionCategory, QuestionType } from '../types';
import { filterByLevel } from '../lib/level';
import { pickWeighted } from '../lib/srs';
import { ELEMENTARY_QUESTIONS } from './elementaryQuestions';
import { JUNIOR_QUESTIONS } from './juniorQuestions';

export { ELEMENTARY_QUESTIONS, JUNIOR_QUESTIONS };

export const BUILTIN_QUESTIONS: Question[] = [...ELEMENTARY_QUESTIONS, ...JUNIOR_QUESTIONS];
export const SOUND_QUESTIONS: Question[] = BUILTIN_QUESTIONS.filter((q) => q.type === 'sound');
export const SHAPE_QUESTIONS: Question[] = BUILTIN_QUESTIONS.filter((q) => q.type === 'shape');

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function withShuffledChoices<T extends { choices: string[] }>(item: T): T {
  return { ...item, choices: shuffleArray(item.choices) };
}

export interface QuizFilterOptions {
  level?: LevelScope;
  type: QuestionType | 'mixed';
  category: QuestionCategory | 'all';
  difficulty: 0 | 1 | 2 | 3;
  count: number;
  focus?: Map<string, number>;
}

export function buildQuizSet(pool: Question[], opts: QuizFilterOptions): Question[] {
  const base = filterByLevel(pool, opts.level ?? 'all');

  const matchFilter = (q: Question) => {
    if (opts.category !== 'all' && q.category !== opts.category) return false;
    if (opts.difficulty !== 0 && q.difficulty !== opts.difficulty) return false;
    return true;
  };

  if (opts.type === 'mixed') {
    const sounds = base.filter((q) => q.type === 'sound' && matchFilter(q));
    const shapes = base.filter((q) => q.type === 'shape' && matchFilter(q));
    const halfSound = Math.ceil(opts.count / 2);
    const halfShape = opts.count - halfSound;

    const pickedSounds = pickWeighted(sounds, halfSound, opts.focus);
    const pickedShapes = pickWeighted(shapes, halfShape, opts.focus);
    let result = [...pickedSounds, ...pickedShapes];

    // 若單邊題數不足，用另一邊補齊
    if (result.length < opts.count) {
      const pickedIds = new Set(result.map((q) => q.id));
      const leftover = base.filter((q) => matchFilter(q) && !pickedIds.has(q.id));
      result = [...result, ...pickWeighted(leftover, opts.count - result.length, opts.focus)];
    }

    // 200 題模擬考固定前半字音、後半字形（比照全國賽正式試卷編排）
    if (opts.count === 200) {
      return [
        ...result.filter((q) => q.type === 'sound'),
        ...result.filter((q) => q.type === 'shape'),
      ];
    }
    return shuffleArray(result);
  }

  const filtered = base.filter((q) => q.type === opts.type && matchFilter(q));
  return pickWeighted(filtered, opts.count, opts.focus);
}

/** 題庫答案裡，教育部筆順網站沒有收錄的字（2026-12-30 逐字查過） */
const NO_STROKE_DATA = new Set('个佮儳勼呴咾啉媠嬭庄徛挵捀捽捾搵摃撋敨晟晡枵殕汫爿痟睭粧紲茈蠓譀賰跙迵閬');

/** 筆順網站用字碼的十進位編號查字；沒收錄的字回傳 null */
export function getMoeStrokeUrl(char: string): string | null {
  const chars = Array.from(char.trim());
  const code = chars[0]?.codePointAt(0) ?? 0;
  if (chars.length !== 1 || code < 0x4e00 || code > 0x9fff || NO_STROKE_DATA.has(chars[0])) return null;
  return `https://stroke-order.learningweb.moe.edu.tw/dictView.jsp?ID=${code}`;
}
