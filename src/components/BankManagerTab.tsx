import { useMemo, useRef, useState } from 'react';
import { Download, PlusCircle, Search, Trash2, Upload } from 'lucide-react';
import type { GradeLevel, LevelScope, Question, QuestionCategory, QuestionType } from '../types';
import { QUESTION_CATEGORIES } from '../lib/category';
import { exportQuestionsToCsv, parseCsvToQuestions } from '../lib/csv';
import { AudioPlayButton } from './AudioPlayButton';
import { QuestionSourceNote } from './QuestionSourceNote';

interface BankManagerTabProps {
  levelScope: LevelScope;
  builtinQuestions: Question[];
  customQuestions: Question[];
  onAddCustomQuestion: (q: Question) => void;
  onImportCustomQuestions: (qs: Question[]) => void;
  onDeleteCustomQuestion: (id: string) => void;
}

export function BankManagerTab({
  levelScope,
  builtinQuestions,
  customQuestions,
  onAddCustomQuestion,
  onImportCustomQuestions,
  onDeleteCustomQuestion,
}: BankManagerTabProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<QuestionType | 'all'>('all');
  const [filterLevel, setFilterLevel] = useState<LevelScope>(levelScope);
  const [filterCat, setFilterCat] = useState<QuestionCategory | 'all'>('all');
  const [showLimit, setShowLimit] = useState(40);

  // 本機新增自訂題表單
  const [newLevel, setNewLevel] = useState<GradeLevel>('elementary');
  const [newType, setNewType] = useState<QuestionType>('sound');
  const [newCat, setNewCat] = useState<QuestionCategory>('校本自訂');
  const [newPhrase, setNewPhrase] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newWrong, setNewWrong] = useState('');
  const [newDef, setNewDef] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const combined = useMemo(() => {
    return [...customQuestions, ...builtinQuestions];
  }, [customQuestions, builtinQuestions]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return combined.filter((q) => {
      if (filterType !== 'all' && q.type !== filterType) return false;
      if (filterLevel !== 'all' && q.level !== filterLevel) return false;
      if (filterCat !== 'all' && q.category !== filterCat) return false;
      if (kw) {
        const hay = `${q.id} ${q.word} ${q.phrase} ${q.targetChar} ${q.answer} ${q.definition}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [combined, search, filterType, filterLevel, filterCat]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    const dist = newWrong
      .split(/[,，|、\s]+/)
      .map((s) => s.trim())
      .filter((s) => s && s !== newAnswer.trim());
    if (!newPhrase.trim() || !newTarget.trim() || !newAnswer.trim() || dist.length < 3) {
      setStatusMsg('請完整填寫詞語、考點、正解與 3 個干擾選項（以逗號分隔）');
      return;
    }
    const word = newType === 'shape' ? newPhrase.trim().replace(/（\s*）/, newAnswer.trim()) : newPhrase.trim();
    const q: Question = {
      id: `TGC${Date.now().toString(36).toUpperCase()}`,
      level: newLevel,
      type: newType,
      category: newCat,
      difficulty: 2,
      phrase: newPhrase.trim(),
      targetChar: newTarget.trim(),
      answer: newAnswer.trim(),
      choices: [newAnswer.trim(), dist[0], dist[1], dist[2]],
      definition: newDef.trim() || '本機自訂台語補充題',
      explanation: newDef.trim() || '本機自訂台語補充題',
      word,
      wordTailo: newType === 'sound' ? newAnswer.trim() : newTarget.trim(),
      source: '本機自訂題庫',
    };
    onAddCustomQuestion(q);
    setNewPhrase('');
    setNewTarget('');
    setNewAnswer('');
    setNewWrong('');
    setNewDef('');
    setStatusMsg(`✅ 已新增「${word}」到本機題庫，現在就會抽到`);
  };

  const handleExport = () => {
    const csv = exportQuestionsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taigi-phonics-${filtered.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { questions, errors } = parseCsvToQuestions(text);
    if (questions.length > 0) {
      onImportCustomQuestions(questions);
      setStatusMsg(`✅ 成功匯入 ${questions.length} 題自訂題目${errors.length > 0 ? `（另有 ${errors.length} 列略過）` : ''}`);
    } else {
      setStatusMsg(errors[0] || '匯入失敗，請確認 CSV 欄位格式');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <QuestionSourceNote builtinCount={builtinQuestions.length} />

      {/* 新增自訂題目＋CSV 匯入匯出 */}
      <div className="paper-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#0e5263]">
              🗂️ 題庫管理（共 {combined.length} 題）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              可以搜尋內建題目、試聽發音，也可以加自己學校的補充題，或用 CSV 匯入匯出
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#d6c9b2] text-xs font-bold text-[#0e5263] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#f2ece0]"
            >
              <Download className="w-4 h-4" /> 匯出篩選結果 CSV
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-[#2d6a4f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" /> 匯入自訂題 CSV
            </button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={(e) => void handleImportFile(e)} className="hidden" />
          </div>
        </div>

        <form onSubmit={handleAdd} className="p-4 rounded-2xl bg-[#fbf8f1] border border-[#e3d9c5] space-y-3">
          <div className="text-xs font-extrabold text-[#0e5263] flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4 text-[#c84b31]" /> 快速新增補充題（只存在這台裝置）
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as GradeLevel)}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
            >
              <option value="elementary">🏫 國小組</option>
              <option value="junior">🎓 國中組</option>
            </select>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as QuestionType)}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
            >
              <option value="sound">漢字寫臺羅</option>
              <option value="shape">臺羅寫漢字</option>
            </select>
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as QuestionCategory)}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
            >
              {QUESTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newPhrase}
              onChange={(e) => setNewPhrase(e.target.value)}
              placeholder={newType === 'sound' ? '詞語（例：雨傘）' : '詞語空格（例：雨（　））'}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
            <input
              type="text"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder={newType === 'sound' ? '考的字（例：傘）' : '臺羅提示（例：suànn）'}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
            <input
              type="text"
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder={newType === 'sound' ? '正解臺羅（例：suànn 或 suann3）' : '正解漢字（例：傘）'}
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newWrong}
              onChange={(e) => setNewWrong(e.target.value)}
              placeholder="3 個干擾選項（用逗號分開，例：suann, suānn, suán）"
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
            <input
              type="text"
              value={newDef}
              onChange={(e) => setNewDef(e.target.value)}
              placeholder="詞義與解析說明（選填）"
              className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#2d6a4f]">{statusMsg}</span>
            <button
              type="submit"
              className="neo-press px-5 py-2 rounded-full bg-[#0e5263] text-white text-xs font-bold cursor-pointer"
            >
              ➕ 新增這題到本機題庫
            </button>
          </div>
        </form>
      </div>

      {/* 題庫搜尋與清單 */}
      <div className="paper-card p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowLimit(40);
              }}
              placeholder="搜尋詞語、漢字、臺羅或釋義…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as QuestionType | 'all')}
            className="px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
          >
            <option value="all">全部題型</option>
            <option value="sound">漢字寫臺羅</option>
            <option value="shape">臺羅寫漢字</option>
          </select>
          <div className="flex gap-2">
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as LevelScope)}
              className="flex-1 px-2.5 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
            >
              <option value="all">全組別</option>
              <option value="elementary">國小組</option>
              <option value="junior">國中組</option>
            </select>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value as QuestionCategory | 'all')}
              className="flex-1 px-2.5 py-2 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold"
            >
              <option value="all">全分類</option>
              {QUESTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs font-bold text-slate-500">
          符合條件共 {filtered.length} 題（目前顯示前 {Math.min(showLimit, filtered.length)} 題）
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#0e5263] text-white text-left">
                <th className="py-2.5 px-3 rounded-tl-xl">編號</th>
                <th className="py-2.5 px-3">組別／題型</th>
                <th className="py-2.5 px-3">詞語與考點</th>
                <th className="py-2.5 px-3">正解</th>
                <th className="py-2.5 px-3">全詞臺羅與釋義</th>
                <th className="py-2.5 px-3 rounded-tr-xl">發音／操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe8da]">
              {filtered.slice(0, showLimit).map((q) => {
                const isCustom = q.source === '本機自訂題庫';
                return (
                  <tr key={q.id} className="hover:bg-[#fbf8f1]">
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">{q.id}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full bg-[#f2ece0] text-[#0e5263] text-[11px] font-bold mr-1">
                        {q.level === 'junior' ? '國中' : '國小'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          q.type === 'sound' ? 'bg-blue-50 text-[#0e5263]' : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {q.type === 'sound' ? '寫臺羅' : '寫漢字'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-kai text-base font-bold text-[#0e5263]">{q.phrase}</span>
                      <span className="ml-1.5 text-xs text-slate-500 font-tailo">({q.targetChar})</span>
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-[#2d6a4f] font-tailo whitespace-nowrap">
                      {q.answer}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 max-w-xs">
                      <div className="font-tailo font-semibold text-[#0e5263]">{q.wordTailo}</div>
                      <div className="truncate" title={q.definition}>
                        {q.definition}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <AudioPlayButton entryId={q.entryId} label="聽" compact />
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomQuestion(q.id)}
                            className="p-1.5 rounded-lg bg-[#fdf0ec] text-[#c84b31] cursor-pointer"
                            title="刪除此本機補充題"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {showLimit < filtered.length && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setShowLimit((n) => n + 60)}
              className="px-5 py-2 rounded-full bg-[#f2ece0] hover:bg-[#0e5263] hover:text-white text-[#0e5263] text-xs font-bold cursor-pointer transition"
            >
              顯示更多題目（還有 {filtered.length - showLimit} 題）
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
