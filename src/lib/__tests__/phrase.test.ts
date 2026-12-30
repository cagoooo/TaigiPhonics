import { describe, expect, it } from 'vitest';
import { BUILTIN_QUESTIONS, getMoeStrokeUrl } from '../../data/questions';
import { READING_TWIN_PAIRS } from '../../data/readingTwinPairs';
import { splitPhrase } from '../phrase';

describe('考的字要標對位置', () => {
  it('擴充區的字算一個字，不會切成兩半', () => {
    expect(splitPhrase('𨑨迌', '迌', 1)).toEqual(['𨑨', '迌', '']);
    expect(splitPhrase('𤆬路', '𤆬', 0)).toEqual(['', '𤆬', '路']);
    expect(splitPhrase('雨傘', '傘')).toEqual(['雨', '傘', '']);
    expect(splitPhrase('雨傘', '貓')).toBeNull();
  });

  it('題庫每一題標紅的字都是考的那個字', () => {
    for (const q of BUILTIN_QUESTIONS.filter((x) => x.type === 'sound')) {
      expect(splitPhrase(q.phrase, q.targetChar, q.targetIndex)?.[1], q.id).toBe(q.targetChar);
    }
    for (const p of READING_TWIN_PAIRS) {
      for (const side of [p.a, p.b]) {
        expect(splitPhrase(side.phrase, p.char, side.targetIndex)?.[1], p.id).toBe(p.char);
      }
    }
  });
});

describe('筆順連結', () => {
  it('用字碼編號查詢，才會直接開到那個字', () => {
    expect(getMoeStrokeUrl('食')).toBe('https://stroke-order.learningweb.moe.edu.tw/dictView.jsp?ID=39135');
  });

  it('筆順網站沒收錄的字不給連結', () => {
    expect(getMoeStrokeUrl('啉')).toBeNull();
    expect(getMoeStrokeUrl('𨑨')).toBeNull();
    expect(getMoeStrokeUrl('')).toBeNull();
  });
});
