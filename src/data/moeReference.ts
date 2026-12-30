import type { Question } from '../types';
import { MOE_EVIDENCE } from './moeEvidence';

export const MOE_DICT_HOME = 'https://sutian.moe.edu.tw/zh-hant/';

export function getMoeEntryUrl(entryId: string): string {
  return `${MOE_DICT_HOME}su/${entryId}/`;
}

export function getMoeSearchUrl(word: string): string {
  return `${MOE_DICT_HOME}tshiau/?lui=tai_su&tsha=${encodeURIComponent(word)}`;
}

/** 自訂題沒有詞目編號，改連到辭典的搜尋結果 */
export function getQuestionDictUrl(q: Question): string {
  return q.entryId ? getMoeEntryUrl(q.entryId) : getMoeSearchUrl(q.word);
}

export function getMoeEvidenceText(q: Question): string | null {
  const ev = MOE_EVIDENCE[q.id];
  return ev ? `教育部《臺灣台語常用詞辭典》「${ev[1]}」${ev[2]}（詞目 ${ev[0]}）` : null;
}
