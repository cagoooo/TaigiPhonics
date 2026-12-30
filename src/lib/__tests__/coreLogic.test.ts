import { describe, expect, it } from 'vitest';
import { ELEMENTARY_QUESTIONS, JUNIOR_QUESTIONS } from '../../data/questions';
import { gradeAnswers } from '../grading';
import { calculateCompetitionScore, calculateSpeedQpm, TARGET_SPEED_QPM } from '../scoring';
import { recordCorrectReview, recordWrongAttempt } from '../srs';
import { getMoeAudioUrl } from '../audioPlayer';
import { getQuestionDictUrl } from '../../data/moeReference';
import { buildLevelShareUrl, parseLevelFromSearch } from '../level';
import { isNewerSwVersion, createTakeoverGate } from '../swVersionGate';
import { exportQuestionsToCsv, parseCsvToQuestions } from '../csv';

describe('台語平台核心計分、SRS、網址解析與 CSV 測試', () => {
  it('15 分鐘 200 題配分與速度達標門檻計算正確', () => {
    expect(TARGET_SPEED_QPM).toBe(13.4);
    expect(calculateCompetitionScore(92, 100, 88, 100)).toBe(90);
    expect(calculateSpeedQpm(200, 900)).toBe(13.3);
    expect(calculateSpeedQpm(200, 890)).toBe(13.5);
  });

  it('批改引擎支援臺羅大小寫與盲寫自評記錄', () => {
    const qSound = ELEMENTARY_QUESTIONS.find((q) => q.type === 'sound')!;
    const qShape = ELEMENTARY_QUESTIONS.find((q) => q.type === 'shape')!;
    const res = gradeAnswers(
      [qSound, qShape],
      { [qSound.id]: qSound.answer.toUpperCase(), [qShape.id]: '（手寫自評待加強）' },
      new Set([qSound.id]),
    );
    expect(res.soundCorrect).toBe(1);
    expect(res.shapeCorrect).toBe(0);
    expect(res.wrong.map((q) => q.id)).toEqual([qShape.id]);
    expect(res.reviewedCorrectIds).toEqual([qSound.id]);
  });

  it('艾賓浩斯錯字本需連對 3 次才移入已攻克', () => {
    const t0 = new Date('2026-12-29T00:00:00Z');
    let book = recordWrongAttempt([], 'TES001', t0);
    expect(book[0].status).toBe('active');
    book = recordCorrectReview(book, 'TES001', t0);
    expect(book[0].status).toBe('active');
    book = recordCorrectReview(book, 'TES001', t0);
    expect(book[0].status).toBe('active');
    book = recordCorrectReview(book, 'TES001', t0);
    expect(book[0].status).toBe('mastered');
  });

  it('組別直達網址可以解析與建立', () => {
    expect(parseLevelFromSearch('?level=junior')).toBe('junior');
    expect(parseLevelFromSearch('?level=unknown')).toBeNull();
    expect(buildLevelShareUrl('https://cagoooo.github.io/TaigiPhonics/', 'junior')).toBe(
      'https://cagoooo.github.io/TaigiPhonics/?level=junior',
    );
  });

  it('教育部錄音與詞條網址依詞目編號產生', () => {
    expect(getMoeAudioUrl('188')).toBe('https://sutian.moe.edu.tw/media/senn/mp3/imtong/subak/0/188.mp3');
    expect(getMoeAudioUrl('14564')).toBe('https://sutian.moe.edu.tw/media/senn/mp3/imtong/subak/14/14564.mp3');
    expect(getMoeAudioUrl('../x')).toBeNull();
    expect(getMoeAudioUrl()).toBeNull();
    const q = ELEMENTARY_QUESTIONS[0];
    expect(getQuestionDictUrl(q)).toBe(`https://sutian.moe.edu.tw/zh-hant/su/${q.entryId}/`);
    expect(getQuestionDictUrl({ ...q, entryId: undefined, word: '厝邊' })).toContain('tshiau/?lui=tai_su&tsha=%E5%8E%9D');
  });

  it('SW 版本閘門避免假更新循環與首次安裝誤重整', () => {
    expect(isNewerSwVersion('1.0.0-abc12345-r2', '1.0.0-abc12345-r1')).toBe(false);
    expect(isNewerSwVersion('1.0.1-def67890-r2', '1.0.0-abc12345-r1')).toBe(true);
    const firstVisit = createTakeoverGate(false);
    expect(firstVisit()).toBe(false);
    expect(firstVisit()).toBe(true);
  });

  it('CSV 匯出再匯入內容不變', () => {
    const sample = [ELEMENTARY_QUESTIONS[0], ELEMENTARY_QUESTIONS[399], JUNIOR_QUESTIONS[0], JUNIOR_QUESTIONS[399]];
    const parsed = parseCsvToQuestions(exportQuestionsToCsv(sample));
    expect(parsed.errors).toEqual([]);
    parsed.questions.forEach((q, i) => {
      const { targetIndex: _i, source: _s, choices, ...rest } = sample[i];
      expect(q).toMatchObject(rest);
      expect([...q.choices].sort()).toEqual([...choices].sort());
    });
  });

  it('CSV 匯入可以用數字標調，看不懂的分類歸到校本自訂', () => {
    const { questions } = parseCsvToQuestions(
      'type,category,phrase,targetChar,answer,choice2,choice3,choice4\nsound,亂填,老師,老,lau7,lau2,lau3,lau5',
    );
    expect(questions[0].choices).toEqual(['lāu', 'láu', 'làu', 'lâu']);
    expect(questions[0].category).toBe('校本自訂');
  });
});
