import { useState } from 'react';
import { ExternalLink, Search, AlertTriangle, Calendar, Globe, Landmark } from 'lucide-react';
import {
  DEDUCTION_TRAPS,
  OFFICIAL_RESOURCES,
  PRACTICE_SITES,
  TRAINING_WEEKS,
} from '../data/resources';
import { MOE_DICT_HOME, getMoeSearchUrl } from '../data/moeReference';
import { getMoeStrokeUrl } from '../data/questions';
import { TailoText } from './TailoText';

type SubTab = 'official' | 'sites' | 'traps' | 'roadmap';

export function ResourcesTab() {
  const [sub, setSub] = useState<SubTab>('official');
  const [lookup, setLookup] = useState('');
  const strokeUrl = getMoeStrokeUrl(lookup);

  const openDict = (e: React.FormEvent) => {
    e.preventDefault();
    const kw = lookup.trim();
    if (!kw) {
      window.open(MOE_DICT_HOME, '_blank', 'noopener,noreferrer');
      return;
    }
    window.open(getMoeSearchUrl(kw), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-5">
      {/* 快查台語辭典與筆順 */}
      <div
        className="rounded-2xl p-5 sm:p-6 text-white shadow-md"
        style={{
          background: 'linear-gradient(135deg, #0a3a47 0%, #0e5263 60%, #1b7486 100%)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold">📚 臺灣台語字音字形資源庫</h2>
            <p className="text-xs text-slate-200 mt-1">
              教育部辭典、臺羅拼音方案、常見扣分地雷，還有 8 週備賽計畫都整理在這裡
            </p>
          </div>
          <form onSubmit={openDict} className="flex gap-2 w-full md:w-auto md:min-w-[420px] lg:min-w-[500px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="輸入台語詞語或單字（例：雨傘、囡仔）"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white text-slate-800 text-xs sm:text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#c84b31] hover:bg-[#b53e25] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              查台語詞
            </button>
            {strokeUrl && (
              <a
                href={strokeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold shrink-0 inline-flex items-center"
              >
                查筆順
              </a>
            )}
          </form>
        </div>
      </div>

      {/* 四大子分頁切換 */}
      <div className="flex flex-wrap gap-2">
        {[
          { k: 'official', label: '🏛️ 教育部與官方網站', icon: Landmark },
          { k: 'sites', label: '🌐 查詞工具與姊妹站', icon: Globe },
          { k: 'traps', label: '⚠️ 常見扣分地雷', icon: AlertTriangle },
          { k: 'roadmap', label: '🧭 8 週備賽計畫', icon: Calendar },
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setSub(item.k as SubTab)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border cursor-pointer transition ${
              sub === item.k
                ? 'bg-[#0e5263] text-white border-[#0e5263]'
                : 'bg-white text-slate-700 border-[#d6c9b2] hover:bg-[#f2ece0]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === 'official' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
          {OFFICIAL_RESOURCES.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="paper-card p-5 hover:border-[#0e5263] hover:shadow-md transition flex flex-col justify-between gap-3 no-underline group"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500">{res.org}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#fdf0ec] text-[#c84b31] text-[11px] font-extrabold">
                    {res.badge}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#0e5263] mt-1.5 group-hover:text-[#c84b31] flex items-center gap-1.5">
                  {res.title}
                  <ExternalLink className="w-4 h-4 shrink-0 opacity-60" />
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{res.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {res.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-[#f2ece0] text-[#0e5263] text-[11px] font-semibold">
                    #{t}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
      )}

      {sub === 'sites' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#eaf5ef] border border-[#b7e4c7] text-xs sm:text-sm text-[#1b4332]">
            💡 平常在這裡練準確和速度，遇到不確定的詞就查辭典、聽發音，再固定印紙本卷來寫，手感才會跟得上
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
            {PRACTICE_SITES.map((site) => (
              <a
                key={site.id}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="paper-card p-5 hover:border-[#0e5263] hover:shadow-md transition flex flex-col justify-between gap-3 no-underline group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">{site.org}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0e5263] text-[11px] font-extrabold">
                      {site.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0e5263] mt-1.5 group-hover:text-[#c84b31] flex items-center gap-1.5">
                    {site.title}
                    <ExternalLink className="w-4 h-4 shrink-0 opacity-60" />
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{site.description}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {site.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md bg-[#f2ece0] text-[#0e5263] text-[11px] font-semibold">
                      #{t}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {sub === 'traps' && (
        <div className="space-y-4">
          {DEDUCTION_TRAPS.map((trap) => (
            <div key={trap.id} className="paper-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#0e5263]">{trap.title}</h3>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-extrabold ${
                    trap.severity.includes('整題沒分')
                      ? 'bg-[#c84b31] text-white'
                      : trap.severity.includes('最常扣分')
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-blue-50 text-[#0e5263]'
                  }`}
                >
                  {trap.severity}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed"><TailoText>{trap.rule}</TailoText></p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#fdf0ec] border border-[#f5c2b6] text-[#9b2c1a]">
                  <div className="font-extrabold mb-1">❌ 容易寫成</div>
                  <div><TailoText>{trap.exampleBad}</TailoText></div>
                </div>
                <div className="p-3 rounded-xl bg-[#eaf5ef] border border-[#b7e4c7] text-[#1b4332]">
                  <div className="font-extrabold mb-1">✅ 正確寫法</div>
                  <div><TailoText>{trap.exampleGood}</TailoText></div>
                </div>
              </div>
              <div className="text-xs font-semibold text-[#0e5263] bg-[#fbf8f1] px-3.5 py-2 rounded-xl border border-[#e3d9c5]">
                💡 小撇步：<TailoText>{trap.tip}</TailoText>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'roadmap' && (
        <div className="space-y-3.5">
          {TRAINING_WEEKS.map((w) => (
            <div key={w.week} className="paper-card p-5 flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-16 h-16 rounded-2xl bg-[#0e5263] text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] opacity-80">WEEK</span>
                <span className="text-2xl font-black leading-none">{w.week}</span>
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-[#0e5263]">
                    第 {w.week} 週｜{w.phase}
                  </h3>
                  <span className="px-3 py-0.5 rounded-full bg-[#eaf5ef] text-[#2d6a4f] text-xs font-extrabold">
                    目標速度：{w.targetSpeed}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-700">核心目標：{w.goal}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="p-3 rounded-xl bg-[#fbf8f1] border border-[#e3d9c5]">
                    <div className="font-extrabold text-[#0e5263] mb-1">🎒 學生本週任務</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 m-0">
                      {w.studentTasks.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                    <div className="font-extrabold text-amber-900 mb-1">👩‍🏫 指導／陪練老師重點</div>
                    <p className="text-amber-950 m-0 leading-relaxed">{w.teacherFocus}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 教育部辭典資料授權聲明 */}
      <div className="paper-card p-4 bg-[#fbf8f1] text-xs text-slate-600 leading-relaxed">
        📖 <strong>資料來源與授權說明</strong>：本站的台語詞目、音讀、釋義和真人發音都來自教育部《臺灣台語常用詞辭典》（
        <a
          href="https://sutian.moe.edu.tw/zh-hant/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0e5263] font-bold underline"
        >
          sutian.moe.edu.tw
        </a>
        ），採創用 CC「姓名標示－禁止改作 3.0 臺灣」（CC BY-ND 3.0 TW）授權釋出；釋義照原文引用，發音直接播放辭典網站的音檔，不轉檔、不改作；題目與選項為本站自編練習題，不是歷屆試題，也不是教育部審定的題庫
      </div>
    </div>
  );
}
