import { describe, expect, it } from 'vitest';
import {
  assembleTailo,
  compareTailo,
  getTonesForFinal,
  isEnteringBase,
  isValidTailo,
  normalizeTailo,
  parseTailo,
} from '../tailo';

describe('臺羅拼音引擎', () => {
  it('調號標在正確的字母上', () => {
    expect(assembleTailo('l', 'au', 7)).toBe('lāu');
    expect(assembleTailo('k', 'oo', 2)).toBe('kóo');
    expect(assembleTailo('tsh', 'iu', 2)).toBe('tshiú');
    expect(assembleTailo('ts', 'ui', 2)).toBe('tsuí');
    expect(assembleTailo('kh', 'ue', 3)).toBe('khuè');
    expect(assembleTailo('p', 'ng', 7)).toBe('pn̄g');
    expect(assembleTailo('', 'm', 7)).toBe('m̄');
    expect(assembleTailo('t', 'iunn', 5)).toBe('tiûnn');
    expect(assembleTailo('t', 'it', 8)).toBe('ti̍t');
    expect(assembleTailo('s', 'ann', 1)).toBe('sann');
    expect(assembleTailo('p', 'ah', 4)).toBe('pah');
  });

  it('拆得開聲母、韻母和聲調，鼻音可以自己當韻母', () => {
    expect(parseTailo('tshiú')).toEqual({ initial: 'tsh', final: 'iu', tone: 2 });
    expect(parseTailo('ǹg')).toEqual({ initial: '', final: 'ng', tone: 3 });
    expect(parseTailo('ngóo')).toEqual({ initial: 'ng', final: 'oo', tone: 2 });
    expect(parseTailo('mn̂g')).toEqual({ initial: 'm', final: 'ng', tone: 5 });
    expect(parseTailo('khuah')).toEqual({ initial: 'kh', final: 'uah', tone: 4 });
  });

  it('入聲只能配第 4、8 調，其他韻尾不行', () => {
    expect(isEnteringBase('tong')).toBe(false);
    expect(isEnteringBase('tok')).toBe(true);
    expect(isValidTailo('ta̍k')).toBe(true);
    expect(isValidTailo('tâk')).toBe(false);
    expect(isValidTailo('ta̍ng')).toBe(false);
    expect(getTonesForFinal('ang').map((t) => t.tone)).toEqual([1, 2, 3, 5, 7]);
    expect(getTonesForFinal('ah').map((t) => t.tone)).toEqual([4, 8]);
  });

  it('可以用數字輸入聲調，大小寫不影響', () => {
    expect(normalizeTailo('LAU7')).toBe('lāu');
    expect(normalizeTailo('tit8')).toBe('ti̍t');
    expect(compareTailo('khuah4', 'khuah')).toBe(true);
    expect(compareTailo('Lâng', 'lâng')).toBe(true);
    expect(compareTailo('lang5', 'lâng')).toBe(true);
  });

  it('調號位置標錯就算錯，和正式比賽一樣', () => {
    expect(isValidTailo('tsúi')).toBe(false);
    expect(compareTailo('tsúi', 'tsuí')).toBe(false);
    expect(isValidTailo('tshíu')).toBe(false);
    expect(isValidTailo('abc')).toBe(false);
    expect(isValidTailo('lau6')).toBe(false);
  });
});
