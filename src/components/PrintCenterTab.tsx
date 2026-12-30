import { useEffect, useMemo, useState } from 'react';
import { Printer, FileCheck2, FileText, BookMarked, Zap } from 'lucide-react';
import type {
  LevelScope,
  PrintJobConfig,
  Question,
  QuestionCategory,
  QuestionType,
  WrongWordEntry,
} from '../types';
import { buildQuizSet } from '../data/questions';
import { filterByLevel, getLevelMeta } from '../lib/level';
import { QUESTION_CATEGORIES } from '../lib/category';
import { loadPrintHeaderOrg, loadStudentLabel, savePrintHeaderOrg, saveStudentLabel } from '../lib/storage';

interface PrintCenterTabProps {
  levelScope: LevelScope;
  scopedQuestions: Question[];
  allQuestions: Question[];
  wrongBook: WrongWordEntry[];
  onTriggerPrint: (job: PrintJobConfig) => void;
}

type WrongPrintFilter = 'all' | 'sound' | 'shape' | 'level';

export function PrintCenterTab({
  levelScope,
  scopedQuestions,
  allQuestions,
  wrongBook,
  onTriggerPrint,
}: PrintCenterTabProps) {
  const levelMeta = getLevelMeta(levelScope);
  const [paperLayout, setPaperLayout] = useState<'horizontal' | 'vertical'>('horizontal');
  const [headerOrg, setHeaderOrg] = useState<string>(() => loadPrintHeaderOrg());
  const [studentLabel, setStudentLabel] = useState<string>(() => loadStudentLabel());
  const [seedQuestions, setSeedQuestions] = useState<Question[]>(() =>
    buildQuizSet(scopedQuestions, { type: 'mixed', category: 'all', difficulty: 0, count: 200 }),
  );
  const [customType, setCustomType] = useState<QuestionType | 'mixed'>('mixed');
  const [customCategory, setCustomCategory] = useState<QuestionCategory | 'all'>('all');
  const [customCount, setCustomCount] = useState<number>(50);
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    buildQuizSet(scopedQuestions, { type: 'mixed', category: 'all', difficulty: 0, count: 50 }),
  );
  const [wrongFilter, setWrongFilter] = useState<WrongPrintFilter>('all');

  useEffect(() => {
    setSeedQuestions(
      buildQuizSet(scopedQuestions, { type: 'mixed', category: 'all', difficulty: 0, count: 200 }),
    );
    setCustomQuestions(
      buildQuizSet(scopedQuestions, {
        type: customType,
        category: customCategory,
        difficulty: 0,
        count: customCount,
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelScope, scopedQuestions]);

  const regenerate200 = () => {
    setSeedQuestions(
      buildQuizSet(scopedQuestions, { type: 'mixed', category: 'all', difficulty: 0, count: 200 }),
    );
  };

  const regenerateCustom = (
    nextType: QuestionType | 'mixed',
    cat: QuestionCategory | 'all',
    cnt: number,
  ) => {
    setCustomType(nextType);
    setCustomCategory(cat);
    setCustomCount(cnt);
    setCustomQuestions(
      buildQuizSet(scopedQuestions, { type: nextType, category: cat, difficulty: 0, count: cnt }),
    );
  };

  const activeWrongQuestions = useMemo(() => {
    const map = new Map(allQuestions.map((q) => [q.id, q]));
    return wrongBook
      .filter((w) => w.status === 'active')
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .map((w) => map.get(w.questionId))
      .filter((q): q is Question => Boolean(q));
  }, [wrongBook, allQuestions]);

  const soundWrongQuestions = useMemo(
    () => activeWrongQuestions.filter((q) => q.type === 'sound'),
    [activeWrongQuestions],
  );
  const shapeWrongQuestions = useMemo(
    () => activeWrongQuestions.filter((q) => q.type === 'shape'),
    [activeWrongQuestions],
  );
  const levelWrongQuestions = useMemo(
    () => filterByLevel(activeWrongQuestions, levelScope),
    [activeWrongQuestions, levelScope],
  );

  const filteredWrongQuestions =
    wrongFilter === 'sound'
      ? soundWrongQuestions
      : wrongFilter === 'shape'
        ? shapeWrongQuestions
        : wrongFilter === 'level'
          ? levelWrongQuestions
          : activeWrongQuestions;

  const resolvedHeaderOrg = headerOrg.trim() || undefined;
  const customTypeLabel =
    customType === 'sound' ? '漢字寫臺羅' : customType === 'shape' ? '臺羅寫漢字' : '字音字形';

  return (
    <div className="space-y-6">
      <div className="paper-card p-5 bg-gradient-to-r from-[#fbf8f1] to-white border-l-4 border-l-[#0e5263] space-y-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#0e5263]">🖨️ 全國賽規格・台語紙本模擬卷</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            正式比賽是<strong>紙本手寫、限時 15 分鐘、用藍黑原子筆或鋼筆、塗改不計分</strong>，所以線上練熟以後一定要印出來寫寫看，按下按鈕後選「列印」或「另存為 PDF」就可以～
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[#0e5263]">考卷排版方向：</span>
          <button
            type="button"
            onClick={() => setPaperLayout('horizontal')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
              paperLayout === 'horizontal'
                ? 'bg-[#0e5263] text-white border-[#0e5263]'
                : 'bg-white text-slate-700 border-[#d6c9b2]'
            }`}
          >
            📄 橫書四欄好讀版（日常練寫）
          </button>
          <button
            type="button"
            onClick={() => setPaperLayout('vertical')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
              paperLayout === 'vertical'
                ? 'bg-[#c84b31] text-white border-[#c84b31]'
                : 'bg-white text-slate-700 border-[#d6c9b2]'
            }`}
          >
            🏛️ 直書正式賽卷版（右至左擬真考場）
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
            <label htmlFor="tg-header-org" className="text-xs font-extrabold text-[#0e5263] shrink-0">
              🏫 考卷抬頭校名（選填）：
            </label>
            <input
              id="tg-header-org"
              type="text"
              value={headerOrg}
              onChange={(e) => {
                setHeaderOrg(e.target.value);
                savePrintHeaderOrg(e.target.value);
              }}
              placeholder="留空預設石門國小，外校老師可自填校名"
              className="flex-1 px-3 py-1.5 rounded-xl border border-[#d6c9b2] bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0e5263]"
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
            <label htmlFor="tg-student-lbl" className="text-xs font-extrabold text-[#0e5263] shrink-0">
              🪪 選手班級代號（選填）：
            </label>
            <input
              id="tg-student-lbl"
              type="text"
              value={studentLabel}
              onChange={(e) => {
                setStudentLabel(e.target.value);
                saveStudentLabel(e.target.value);
              }}
              placeholder="留空印出底線手寫欄"
              className="flex-1 px-3 py-1.5 rounded-xl border border-[#d6c9b2] bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0e5263]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 卡片 1：正式 15 分鐘 200 題模擬卷 + 解答卷 */}
        <div className="paper-card p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#fdf0ec] text-[#c84b31] text-xs font-extrabold">
                全國賽 15 分鐘規格 · {levelMeta.label}
              </span>
              <h3 className="text-base font-extrabold text-[#0e5263] mt-2">
                📄 {levelMeta.label} 200 題模擬卷（100 題寫臺羅＋100 題寫漢字）
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                同組抽題可分別印出「學生手寫卷」與「教師紅字解答卷」，題號 100% 對應、批改超輕鬆
              </p>
            </div>
            <FileText className="w-7 h-7 text-[#0e5263] shrink-0" />
          </div>

          <div className="p-3 rounded-xl bg-[#fbf8f1] border border-[#e3d9c5] text-xs text-slate-700 flex items-center justify-between gap-2">
            <span>
              目前卷面已備妥：<strong>{seedQuestions.length} 題</strong>（首題：{seedQuestions[0]?.phrase}）
            </span>
            <button
              type="button"
              onClick={regenerate200}
              className="shrink-0 whitespace-nowrap px-3 py-1 rounded-lg bg-white border border-[#d6c9b2] font-bold text-[#0e5263] cursor-pointer hover:bg-[#f2ece0]"
            >
              🎲 重新換一份卷
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                onTriggerPrint({
                  kind: 'mock200',
                  title: levelMeta.paperTitle,
                  subtitle: `時間：15 分鐘 ｜ 滿分：100 分（每字 0.5 分） ｜ 限用藍黑原子筆，塗改不計分 ｜ 臺羅一律標本調`,
                  questions: seedQuestions,
                  showAnswers: false,
                  studentLabel,
                  headerOrg: resolvedHeaderOrg,
                  layout: paperLayout,
                })
              }
              className="neo-press py-3 px-4 rounded-xl bg-[#0e5263] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> 列印學生手寫卷
            </button>

            <button
              type="button"
              onClick={() =>
                onTriggerPrint({
                  kind: 'answer200',
                  title: levelMeta.paperAnswerTitle,
                  subtitle: `與同組學生手寫卷題號完全對應，答案依教育部《臺灣台語常用詞辭典》與《臺灣台語羅馬字拼音方案》`,
                  questions: seedQuestions,
                  showAnswers: true,
                  studentLabel,
                  headerOrg: resolvedHeaderOrg,
                  layout: paperLayout,
                })
              }
              className="neo-press py-3 px-4 rounded-xl bg-[#c84b31] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" /> 列印教師解答卷
            </button>
          </div>
        </div>

        {/* 卡片 2：個人專屬錯字加強卷 */}
        <div className="paper-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#eaf5ef] text-[#2d6a4f] text-xs font-extrabold">
                  個人弱點精準打擊
                </span>
                <h3 className="text-base font-extrabold text-[#0e5263] mt-2">
                  📕 個人錯字手寫加強卷（共 {activeWrongQuestions.length} 題待攻克）
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  可以只印寫臺羅、只印寫漢字，或只印目前組別的錯字，每題都有手寫格和說明，方便帶回家訂正
                </p>
              </div>
              <BookMarked className="w-7 h-7 text-[#2d6a4f] shrink-0" />
            </div>

            {activeWrongQuestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `全部 (${activeWrongQuestions.length})`],
                    ['sound', `只印寫臺羅 (${soundWrongQuestions.length})`],
                    ['shape', `只印寫漢字 (${shapeWrongQuestions.length})`],
                    ['level', `只印${levelMeta.shortLabel} (${levelWrongQuestions.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWrongFilter(key)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${
                      wrongFilter === key
                        ? 'bg-[#2d6a4f] text-white border-[#2d6a4f]'
                        : 'bg-white text-slate-700 border-[#d6c9b2] hover:bg-[#f2ece0]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={filteredWrongQuestions.length === 0}
            onClick={() =>
              onTriggerPrint({
                kind: 'wrongSheet',
                title: '個人專屬台語錯字加強訂正卷',
                subtitle: '針對待攻克弱點自動生成，請以藍黑筆工整訂正 3 遍並記住調號和用字',
                questions: filteredWrongQuestions,
                showAnswers: true,
                studentLabel,
                headerOrg: resolvedHeaderOrg,
              })
            }
            className="neo-press w-full py-3 px-4 rounded-xl bg-[#2d6a4f] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {filteredWrongQuestions.length > 0
              ? `列印我的錯字加強卷（${filteredWrongQuestions.length} 題）`
              : activeWrongQuestions.length > 0
                ? '這個篩選條件下沒有待攻克錯字'
                : '目前沒有待攻克錯字（先去實戰道場練習吧）'}
          </button>
        </div>
      </div>

      {/* 卡片 3：客製主題週考卷 */}
      <div className="paper-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#0e5263]">
            📝 客製主題週考卷（{levelMeta.icon} {levelMeta.label}）
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => regenerateCustom('sound', 'all', 100)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0e5263] text-xs font-extrabold cursor-pointer transition"
            >
              <Zap className="w-3.5 h-3.5" /> 一鍵配卷：純寫臺羅 100 題
            </button>
            <button
              type="button"
              onClick={() => regenerateCustom('shape', 'all', 100)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#fdf0ec] hover:bg-[#fae2db] border border-[#f2b8a8] text-[#c84b31] text-xs font-extrabold cursor-pointer transition"
            >
              <Zap className="w-3.5 h-3.5" /> 一鍵配卷：純寫漢字 100 題
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">考題類型</label>
            <div className="flex gap-1.5">
              {(
                [
                  ['mixed', '混合'],
                  ['sound', '寫臺羅'],
                  ['shape', '寫漢字'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => regenerateCustom(val, customCategory, customCount)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    customType === val
                      ? val === 'shape'
                        ? 'bg-[#c84b31] text-white border-[#c84b31]'
                        : 'bg-[#0e5263] text-white border-[#0e5263]'
                      : 'bg-white text-slate-700 border-[#d6c9b2]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">選擇主題分類</label>
            <select
              value={customCategory}
              onChange={(e) =>
                regenerateCustom(customType, e.target.value as QuestionCategory | 'all', customCount)
              }
              className="w-full px-3 py-2.5 rounded-xl border border-[#d6c9b2] bg-white text-sm font-bold text-[#0e5263]"
            >
              <option value="all">全部分類混合</option>
              {QUESTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">題數</label>
            <div className="flex gap-2">
              {[20, 40, 50, 100].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => regenerateCustom(customType, customCategory, n)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    customCount === n
                      ? 'bg-[#0e5263] text-white border-[#0e5263]'
                      : 'bg-white text-slate-700 border-[#d6c9b2]'
                  }`}
                >
                  {n} 題
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={customQuestions.length === 0}
            onClick={() =>
              onTriggerPrint({
                kind: 'customQuiz',
                title: `臺灣台語${levelMeta.label}${customTypeLabel}週考卷（${customCategory === 'all' ? '綜合' : customCategory} ${customQuestions.length} 題）`,
                subtitle: '限用藍黑原子筆作答，塗改不計分',
                questions: customQuestions,
                showAnswers: false,
                studentLabel,
                headerOrg: resolvedHeaderOrg,
                layout: paperLayout,
              })
            }
            className="neo-press px-5 py-2.5 rounded-xl bg-[#0e5263] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> 列印主題考卷（{customQuestions.length} 題）
          </button>
          <button
            type="button"
            disabled={customQuestions.length === 0}
            onClick={() =>
              onTriggerPrint({
                kind: 'customQuiz',
                title: `臺灣台語${levelMeta.label}${customTypeLabel}週考卷【解答】（${customCategory === 'all' ? '綜合' : customCategory}）`,
                subtitle: '教師批改對照用',
                questions: customQuestions,
                showAnswers: true,
                studentLabel,
                headerOrg: resolvedHeaderOrg,
                layout: paperLayout,
              })
            }
            className="neo-press px-5 py-2.5 rounded-xl bg-white border-2 border-[#c84b31] text-[#c84b31] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4" /> 列印主題解答卷
          </button>
        </div>
      </div>
    </div>
  );
}
