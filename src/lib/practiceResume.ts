import type { PracticeMode, Question } from '../types';

/** 全國賽臺灣台語字音字形正式限時：15 分鐘（900 秒） */
export const MOCK_LIMIT_SEC = 900;
const STORAGE_KEY = 'taigi_phonics_practice_snapshot_v1';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface PracticeSnapshot {
  mode: PracticeMode;
  title: string;
  items: Array<[string, string, string[]]>;
  currentId: string;
  answers: Record<string, string>;
  flagged: string[];
  startTs: number;
  savedAt: number;
}

export interface ResumablePractice {
  mode: PracticeMode;
  title: string;
  questions: Question[];
  currentIdx: number;
  answers: Record<string, string>;
  flagged: string[];
  startTs: number;
  timeUp: boolean;
}

export function savePracticeSnapshot(snap: PracticeSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
  } catch {
    // ignore quota issues
  }
}

export function clearPracticeSnapshot(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadResumable(
  allQuestions: Question[],
  now: number = Date.now(),
): ResumablePractice | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const snap = JSON.parse(raw) as PracticeSnapshot;
    if (!snap.items?.length || now - snap.savedAt > MAX_AGE_MS) {
      clearPracticeSnapshot();
      return null;
    }
    const byId = new Map(allQuestions.map((q) => [q.id, q]));
    const questions: Question[] = [];
    for (const [id, phrase, choices] of snap.items) {
      const q = byId.get(id);
      if (!q || q.phrase !== phrase) continue;
      questions.push({ ...q, choices });
    }
    if (questions.length === 0) return null;
    const currentIdx = Math.max(0, questions.findIndex((q) => q.id === snap.currentId));
    const elapsedSec = Math.floor((now - snap.startTs) / 1000);
    const timeUp = snap.mode === 'mock200' && elapsedSec >= MOCK_LIMIT_SEC;
    return {
      mode: snap.mode,
      title: snap.title || '',
      questions,
      currentIdx,
      answers: snap.answers || {},
      flagged: snap.flagged || [],
      startTs: snap.startTs,
      timeUp,
    };
  } catch {
    return null;
  }
}
