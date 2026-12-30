import { Flame, Gauge, Target, BookOpenCheck, ArrowRight, Trophy, AlertCircle, Music } from 'lucide-react';
import type { DashboardStats } from '../lib/scoring';
import { TARGET_SPEED_QPM } from '../lib/scoring';
import type { LevelScope, QuestionCategory } from '../types';
import { getLevelMeta } from '../lib/level';
import { TONES } from '../lib/tailo';

interface DashboardTabProps {
  levelScope: LevelScope;
  stats: DashboardStats;
  onStartQuick: (category?: QuestionCategory) => void;
  onStartMock200: () => void;
  onStartWrongReview: () => void;
  onStartReadingTwin: () => void;
  onStartShapeTwin: () => void;
  onGoPrint: () => void;
}

export function DashboardTab({
  levelScope,
  stats,
  onStartQuick,
  onStartMock200,
  onStartWrongReview,
  onStartReadingTwin,
  onStartShapeTwin,
  onGoPrint,
}: DashboardTabProps) {
  const levelMeta = getLevelMeta(levelScope);
  const speedReached = stats.avgSpeedQpm >= TARGET_SPEED_QPM;
  const speedGap = Math.max(0, Math.round((TARGET_SPEED_QPM - stats.avgSpeedQpm) * 10) / 10);
  const progressToNext = stats.rank.nextMilestone
    ? Math.min(100, Math.round((stats.totalQuestions / stats.rank.nextMilestone) * 100))
    : 100;

  return (
    <div className="space-y-6">
      {/* 頂部英雄激勵卡（12 欄對稱 RWD：左 7 欄文案＋右 5 欄 2×2 快速入口） */}
      <section
        className="rounded-3xl p-5 sm:p-7 lg:p-8 xl:p-9 text-white relative overflow-hidden shadow-lg border border-white/10"
        style={{
          background: 'linear-gradient(135deg, #083540 0%, #0e5263 56%, #1a6f80 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -bottom-28 w-72 h-72 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #34d399 0%, transparent 70%)' }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* 左側：狀態標籤＋主標題＋簡明說明 */}
          <div className="lg:col-span-7 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 px-3.5 py-1.5 rounded-2xl sm:rounded-full bg-white/12 border border-white/15 text-amber-200 text-xs sm:text-sm font-bold">
                <span className="whitespace-nowrap">
                  {stats.rank.badge} {stats.rank.title}
                </span>
                {stats.rank.nextTitle && (
                  <>
                    <span className="text-white/35" aria-hidden="true">
                      |
                    </span>
                    <span className="text-amber-100/90 whitespace-nowrap">
                      距「{stats.rank.nextTitle}」{progressToNext}%
                    </span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#c84b31] text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-xs">
                {levelMeta.icon} {levelMeta.label}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl xl:text-[2.05rem] font-extrabold tracking-tight leading-[1.28] text-white">
              每天穩穩練 15 分鐘，把台語調號、入聲尾和漢字練成手感！
            </h2>

            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl m-0">
              全國賽臺灣台語字音字形要在 <strong className="text-white font-extrabold">15 分鐘寫完 200 字</strong>（每分鐘約 {TARGET_SPEED_QPM} 題、每字 0.5 分），這裡的用字、拼音和真人發音都來自教育部《臺灣台語常用詞辭典》，先練準再練快
            </p>
          </div>

          {/* 右側：2×2 結構化行動方格（主次分明、不擠壓左側文案） */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => onStartQuick()}
              className="neo-press group p-3.5 sm:p-4 rounded-2xl bg-[#c84b31] hover:bg-[#b53e25] text-white text-left shadow-md hover:-translate-y-0.5 transition flex flex-col justify-between gap-2 min-h-[82px] sm:min-h-[92px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm sm:text-base font-extrabold leading-tight">🎯 立刻刷題</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </div>
              <span className="text-[11px] sm:text-xs text-white/85 font-semibold leading-snug">
                自選題數與考點
              </span>
            </button>

            <button
              type="button"
              onClick={onStartMock200}
              className="neo-press p-3.5 sm:p-4 rounded-2xl bg-white/14 hover:bg-white/22 border border-white/25 text-white text-left hover:-translate-y-0.5 transition flex flex-col justify-between gap-2 min-h-[82px] sm:min-h-[92px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold leading-tight">🏆 200 題模擬</span>
              <span className="text-[11px] sm:text-xs text-slate-200 font-semibold leading-snug">
                15 分鐘全真計時
              </span>
            </button>

            <button
              type="button"
              onClick={onStartReadingTwin}
              className="neo-press p-3.5 sm:p-4 rounded-2xl bg-teal-950/45 hover:bg-teal-900/60 border border-teal-300/30 text-white text-left hover:-translate-y-0.5 transition flex flex-col justify-between gap-2 min-h-[82px] sm:min-h-[92px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold leading-tight">🎵 同字不同音</span>
              <span className="text-[11px] sm:text-xs text-teal-100/90 font-semibold leading-snug">
                文白異讀・調號對決
              </span>
            </button>

            <button
              type="button"
              onClick={onStartShapeTwin}
              className="neo-press p-3.5 sm:p-4 rounded-2xl bg-amber-950/40 hover:bg-amber-900/55 border border-amber-300/30 text-white text-left hover:-translate-y-0.5 transition flex flex-col justify-between gap-2 min-h-[82px] sm:min-h-[92px] cursor-pointer"
            >
              <span className="text-sm sm:text-base font-extrabold leading-tight">🧩 同音不同字</span>
              <span className="text-[11px] sm:text-xs text-amber-100/90 font-semibold leading-snug">
                讀音一樣，用字不同
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 今日到期錯字即時提醒條 */}
      {stats.dueWrongCount > 0 && (
        <div className="rounded-2xl p-4 bg-[#fdf0ec] border-2 border-[#f2b8a8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#c84b31] shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-[#9b2c1a] text-sm">
                今日有 {stats.dueWrongCount} 個錯字該複習了！
              </div>
              <div className="text-xs text-[#7f2b1c] mt-0.5">
                照艾賓浩斯記憶曲線，今天再對一次就能拉長記憶，連續答對 3 次就正式過關囉
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartWrongReview}
            className="neo-press shrink-0 px-4 py-2 rounded-full bg-[#c84b31] text-white text-xs font-bold cursor-pointer self-start sm:self-center"
          >
            🔥 立刻消滅錯字
          </button>
        </div>
      )}

      {/* 四張努力度 KPI 卡 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        <div className="paper-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
              <span>連續努力天數</span>
              <span className="w-8 h-8 rounded-xl bg-[#fdf0ec] text-[#c84b31] flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0e5263] tabular-nums">
                {stats.streakDays}
              </span>
              <span className="text-xs font-bold text-slate-500">天</span>
            </div>
          </div>
          <div>
            <div className="mt-3 flex items-center gap-1.5" aria-label="近 7 天練習紀錄">
              {stats.weekActiveDays.map((active, i) => (
                <span
                  key={i}
                  className={`h-2.5 flex-1 rounded-full ${active ? 'bg-[#2d6a4f]' : 'bg-[#e8e0cf]'}`}
                  title={active ? '當天有練習' : '尚未練習'}
                />
              ))}
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5">近 7 天打卡燈號（右為今天）</div>
          </div>
        </div>

        <div className="paper-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
              <span>累計完成題數</span>
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-[#0e5263] flex items-center justify-center shrink-0">
                <BookOpenCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0e5263] tabular-nums">
                {stats.totalQuestions}
              </span>
              <span className="text-xs font-bold text-slate-500">題</span>
            </div>
          </div>
          <div>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#0e5263]">
                寫臺羅 {stats.totalSoundQuestions}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">
                寫漢字 {stats.totalShapeQuestions}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5">累計練習 {stats.practiceCount} 回</div>
          </div>
        </div>

        <div className="paper-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
              <span>平均作答速度</span>
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  speedReached ? 'bg-[#eaf5ef] text-[#2d6a4f]' : 'bg-amber-50 text-amber-600'
                }`}
              >
                <Gauge className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tabular-nums ${
                  speedReached ? 'text-[#2d6a4f]' : 'text-[#0e5263]'
                }`}
              >
                {stats.avgSpeedQpm}
              </span>
              <span className="text-xs font-bold text-slate-500">題／分</span>
            </div>
          </div>
          <div>
            <div className="mt-2 text-xs font-bold">
              {stats.practiceCount === 0 ? (
                <span className="text-slate-500">目標：{TARGET_SPEED_QPM} 題／分</span>
              ) : speedReached ? (
                <span className="text-[#2d6a4f]">✅ 已達全國賽 15 分鐘節奏！</span>
              ) : (
                <span className="text-amber-700">距 {TARGET_SPEED_QPM} 題／分還差 {speedGap} 題</span>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-[#efe8da] mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full ${speedReached ? 'bg-[#2d6a4f]' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(100, (stats.avgSpeedQpm / TARGET_SPEED_QPM) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="paper-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
              <span>平均得分 & 錯字庫</span>
              <span className="w-8 h-8 rounded-xl bg-[#eaf5ef] text-[#2d6a4f] flex items-center justify-center shrink-0">
                <Target className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0e5263] tabular-nums">
                {stats.avgScore}
              </span>
              <span className="text-xs font-bold text-slate-500">/ 100 分</span>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded-full bg-[#fdf0ec] text-[#c84b31]">
              待攻克 {stats.activeWrongCount} 題
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#eaf5ef] text-[#2d6a4f]">
              已消滅 {stats.masteredWrongCount} 題
            </span>
          </div>
        </div>
      </div>

      {/* 趨勢圖＋各考點掌握度 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        <div className="paper-card p-5 lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base lg:text-xl font-extrabold text-[#0e5263]">
                📈 近期成績與速度趨勢
              </h3>
              <p className="text-xs text-slate-500">顯示最近 10 次測驗分數（滿分 100）與每分鐘答題速度</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold shrink-0 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-[#0e5263]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0e5263]" /> 分數
              </span>
              <span className="inline-flex items-center gap-1 text-[#2d6a4f]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2d6a4f]" /> 速度(題/分)
              </span>
            </div>
          </div>

          {stats.recentTrend.length === 0 ? (
            <div className="flex-1 min-h-[210px] rounded-2xl bg-[#fbf8f1] border border-dashed border-[#d6c9b2] flex flex-col items-center justify-center p-6 text-center">
              <Trophy className="w-10 h-10 text-amber-500 mb-2" />
              <div className="font-bold text-[#0e5263] text-sm">還沒有練習紀錄喔！</div>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                先做一回 10 題快速暖身，這裡就會立刻畫出你的專屬進步曲線～
              </p>
              <button
                type="button"
                onClick={() => onStartQuick()}
                className="mt-3 px-4 py-2 rounded-full bg-[#0e5263] text-white text-xs font-bold cursor-pointer"
              >
                開始第一回暖身
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 540 210" className="w-full h-52 min-w-[320px]">
                {[0, 50, 80, 100].map((v) => {
                  const y = 175 - (v / 100) * 145;
                  return (
                    <g key={v}>
                      <line
                        x1="36"
                        y1={y}
                        x2="520"
                        y2={y}
                        stroke={v === 80 ? '#b7e4c7' : '#ece5d8'}
                        strokeDasharray={v === 80 ? '4 4' : undefined}
                        strokeWidth="1"
                      />
                      <text x="6" y={y + 4} fontSize="10" fill="#64748b">
                        {v}
                      </text>
                    </g>
                  );
                })}
                {stats.recentTrend.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#0e5263"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={stats.recentTrend
                      .map((p, i) => {
                        const x = 52 + (i * 450) / Math.max(1, stats.recentTrend.length - 1);
                        const y = 175 - (Math.min(100, p.score) / 100) * 145;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}
                {stats.recentTrend.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#2d6a4f"
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                    strokeLinecap="round"
                    points={stats.recentTrend
                      .map((p, i) => {
                        const x = 52 + (i * 450) / Math.max(1, stats.recentTrend.length - 1);
                        const y = 175 - (Math.min(20, p.speedQpm) / 20) * 145;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}
                {stats.recentTrend.map((p, i) => {
                  const x =
                    stats.recentTrend.length === 1
                      ? 270
                      : 52 + (i * 450) / Math.max(1, stats.recentTrend.length - 1);
                  const yScore = 175 - (Math.min(100, p.score) / 100) * 145;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={yScore} r="5" fill="#0e5263" stroke="#fff" strokeWidth="2" />
                      <text x={x} y={yScore - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0e5263">
                        {p.score}
                      </text>
                      <text x={x} y="196" textAnchor="middle" fontSize="9.5" fill="#64748b">
                        {p.label.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-[#efe8da] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              漢字寫臺羅累計正確率：<strong className="text-[#0e5263]">{stats.soundAccuracyPct}%</strong>
              <span className="mx-2 text-slate-300">|</span>
              臺羅寫漢字累計正確率：<strong className="text-[#c84b31]">{stats.shapeAccuracyPct}%</strong>
            </span>
            <button
              type="button"
              onClick={onGoPrint}
              className="text-[#0e5263] font-bold hover:text-[#c84b31] cursor-pointer"
            >
              🖨️ 印一份 15 分鐘紙本模擬卷練手感 →
            </button>
          </div>
        </div>

        <div className="paper-card p-5 lg:col-span-5">
          <h3 className="text-base lg:text-xl font-extrabold text-[#0e5263] mb-1">🎯 各考點掌握度</h3>
          <p className="text-xs text-slate-500 mb-4">點任一類別就能直接針對那個弱項開練！</p>

          <div className="space-y-3">
            {stats.categoryMastery.map((cat) => (
              <div key={cat.category} className="group">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800">{cat.category}</span>
                  <div className="flex items-center gap-2">
                    {cat.activeWrongCount > 0 ? (
                      <span className="text-[#c84b31] font-bold">待加強 {cat.activeWrongCount} 題</span>
                    ) : stats.practiceCount === 0 ? (
                      <span className="text-slate-500 font-semibold">還沒開始練</span>
                    ) : (
                      <span className="text-[#2d6a4f] font-semibold">目前沒有錯題</span>
                    )}
                    <button
                      type="button"
                      onClick={() => onStartQuick(cat.category)}
                      className="px-2.5 py-0.5 rounded-full bg-[#f2ece0] hover:bg-[#0e5263] hover:text-white text-[#0e5263] font-bold transition cursor-pointer"
                    >
                      特訓
                    </button>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-[#efe8da] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: stats.practiceCount === 0 ? '0%' : `${cat.masteryPct}%`,
                      background:
                        cat.activeWrongCount === 0
                          ? '#2d6a4f'
                          : cat.masteryPct >= 85
                            ? '#0e5263'
                            : '#c84b31',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 聲調速查卡 */}
      <div className="paper-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base lg:text-xl font-extrabold text-[#0e5263] flex items-center gap-2">
              <Music className="w-5 h-5 text-[#c84b31]" /> 臺羅聲調速查卡
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              比賽一律標本調，調號要標在對的母音上，-p／-t／-k／-h 結尾的是入聲（第 4、第 8 調）
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#eaf5ef] text-[#2d6a4f] text-xs font-extrabold">
            第 6 調和第 2 調相同，所以不列
          </span>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
        >
          {TONES.map((t) => (
            <div
              key={t.tone}
              className={`p-3 rounded-2xl border text-center space-y-1 ${
                t.entering ? 'bg-[#fdf0ec] border-[#f2b8a8]' : 'bg-[#fbf8f1] border-[#e3d9c5]'
              }`}
            >
              <div className="text-xs font-bold text-slate-600">{t.label}</div>
              <div className="text-2xl font-black text-[#c84b31] font-tailo">
                {t.example.split(' ')[1]}
              </div>
              <div className="text-xs font-bold text-[#0e5263] font-tailo">例字「{t.example.split(' ')[0]}」</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
