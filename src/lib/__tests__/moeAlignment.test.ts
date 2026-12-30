import { describe, expect, it } from 'vitest';
import { BUILTIN_QUESTIONS, ELEMENTARY_QUESTIONS, JUNIOR_QUESTIONS, buildQuizSet } from '../../data/questions';
import { MOE_EVIDENCE } from '../../data/moeEvidence';
import { READING_TWIN_PAIRS } from '../../data/readingTwinPairs';
import { SHAPE_TWIN_PAIRS } from '../../data/shapeTwinPairs';
import { filterByLevel } from '../level';
import { QUESTION_CATEGORIES } from '../category';
import { TAILO_FINALS, TAILO_INITIALS, isValidTailo, parseTailo } from '../tailo';

const SOUND = BUILTIN_QUESTIONS.filter((q) => q.type === 'sound');
const SHAPE = BUILTIN_QUESTIONS.filter((q) => q.type === 'shape');
const PUNCT = /[，。、；：！？]/;

/** 不看題庫的答案，直接從辭典原文推出第 n 個漢字的讀音 */
function readingFromDict(id: string, charIndex: number): string {
  const [, han, tailo] = MOE_EVIDENCE[id];
  const syllables = tailo
    .replace(/【.*?】/g, '')
    .toLowerCase()
    .normalize('NFC')
    .split(/[\s\-,.;:!?]+/)
    .filter(Boolean);
  const chars = [...han.replace(/【.*?】/g, '').replace(/。$/, '')];
  expect(syllables.length, id).toBe(chars.filter((c) => !PUNCT.test(c)).length);
  return syllables[chars.slice(0, charIndex).filter((c) => !PUNCT.test(c)).length];
}

describe('題庫逐題對照教育部《臺灣台語常用詞辭典》', () => {
  it('國小、國中各 400 題，字音字形各半，另有 80 組對決', () => {
    for (const bank of [ELEMENTARY_QUESTIONS, JUNIOR_QUESTIONS]) {
      expect(bank).toHaveLength(400);
      expect(bank.filter((q) => q.type === 'sound')).toHaveLength(200);
    }
    expect(new Set(BUILTIN_QUESTIONS.map((q) => q.id)).size).toBe(800);
    expect(new Set(BUILTIN_QUESTIONS.map((q) => q.entryId)).size).toBe(800);
    for (const pairs of [READING_TWIN_PAIRS, SHAPE_TWIN_PAIRS]) {
      expect(filterByLevel<{ level: 'elementary' | 'junior' }>(pairs, 'elementary')).toHaveLength(20);
      expect(filterByLevel<{ level: 'elementary' | 'junior' }>(pairs, 'junior')).toHaveLength(20);
    }
    for (const q of BUILTIN_QUESTIONS) expect(QUESTION_CATEGORIES).toContain(q.category);
  });

  it('每一題的漢字、臺羅和答案都能從辭典原文推出來', () => {
    for (const q of BUILTIN_QUESTIONS) {
      const [entryId, han, tailo] = MOE_EVIDENCE[q.id];
      expect(q.entryId, q.id).toBe(entryId);
      expect(han.replace(/【.*?】/g, '').replace(/。$/, ''), q.id).toBe(q.word);
      expect(tailo, q.id).toBe(q.wordTailo);
      const chars = [...q.word];
      if (q.type === 'sound') {
        expect(q.phrase, q.id).toBe(q.word);
        expect(chars[q.targetIndex!], q.id).toBe(q.targetChar);
        expect(readingFromDict(q.id, q.targetIndex!), q.id).toBe(q.answer);
      } else {
        const at = [...q.phrase.replace('（　）', '□')].indexOf('□');
        expect(chars[at], q.id).toBe(q.answer);
        expect(readingFromDict(q.id, at), q.id).toBe(q.targetChar);
      }
    }
  });

  it('對決題的兩邊也都能從辭典原文推出來', () => {
    for (const p of READING_TWIN_PAIRS) {
      for (const side of ['a', 'b'] as const) {
        const s = p[side];
        expect([...s.phrase][s.targetIndex], p.id).toBe(p.char);
        expect(readingFromDict(p.id + side, s.targetIndex), p.id).toBe(s.answer);
        expect(MOE_EVIDENCE[p.id + side][0]).toBe(s.entryId);
      }
      expect(p.a.answer).not.toBe(p.b.answer);
      expect(new Set(p.choices).size).toBe(4);
      expect(p.choices).toEqual(expect.arrayContaining([p.a.answer, p.b.answer]));
    }
    for (const p of SHAPE_TWIN_PAIRS) {
      for (const side of ['a', 'b'] as const) {
        const s = p[side];
        expect(s.phrase.replace('（　）', s.answer), p.id).toBe(s.word);
        expect(readingFromDict(p.id + side, [...s.word].indexOf(s.answer)), p.id).toBe(s.tailo);
      }
      expect(p.a.tailo).toBe(p.b.tailo);
      expect(p.a.answer).not.toBe(p.b.answer);
      expect(new Set(p.choices).size).toBe(4);
      expect(p.choices).toEqual(expect.arrayContaining([p.a.answer, p.b.answer]));
    }
  });

  it('所有臺羅選項都合法、調號位置正確，而且拼組鍵盤打得出答案', () => {
    const finals = Object.values(TAILO_FINALS).flat();
    for (const q of SOUND) {
      expect(new Set(q.choices).size, q.id).toBe(4);
      expect(q.choices, q.id).toContain(q.answer);
      for (const c of q.choices) expect(isValidTailo(c), `${q.id} ${c}`).toBe(true);
      const syl = parseTailo(q.answer)!;
      expect(finals, `${q.id} ${q.answer}`).toContain(syl.final);
      if (syl.initial) expect(TAILO_INITIALS).toContain(syl.initial);
    }
    for (const p of READING_TWIN_PAIRS) for (const c of p.choices) expect(isValidTailo(c), p.id).toBe(true);
  });

  it('題目不會自己洩漏答案，j 開頭（各地唸法不同）的音不考', () => {
    for (const q of SHAPE) {
      expect(q.phrase.match(/（　）/g), q.id).toHaveLength(1);
      expect(`${q.phrase}${q.definition}`, q.id).not.toContain(q.answer);
      expect(new Set(q.choices).size, q.id).toBe(4);
      expect(q.choices, q.id).toContain(q.answer);
      expect(q.strokeTip, q.id).toBeTruthy();
    }
    for (const q of SOUND) {
      const latin = q.definition.toLowerCase().normalize('NFC').split(/[^\p{Script=Latin}\p{M}]+/u);
      expect(latin, q.id).not.toContain(q.answer);
      expect(q.answer.startsWith('j'), q.id).toBe(false);
    }
  });

  it('各組都能組出 200 題不重複的模擬卷：前 100 題字音、後 100 題字形', () => {
    for (const level of ['elementary', 'junior', 'all'] as const) {
      const mock = buildQuizSet(BUILTIN_QUESTIONS, { level, type: 'mixed', category: 'all', difficulty: 0, count: 200 });
      expect(new Set(mock.map((q) => q.id)).size).toBe(200);
      expect(mock.slice(0, 100).every((q) => q.type === 'sound')).toBe(true);
      expect(mock.slice(100).every((q) => q.type === 'shape')).toBe(true);
    }
  });
});
