import { useState } from 'react';
import { Check, Link2, Lock } from 'lucide-react';
import type { LevelScope } from '../types';
import { buildLevelShareUrl, getLevelMeta, LEVEL_OPTIONS, siteBaseUrl } from '../lib/level';

interface LevelSwitcherProps {
  levelScope: LevelScope;
  elementaryCount: number;
  juniorCount: number;
  locked?: boolean;
  onChangeLevel: (next: LevelScope) => void;
}

export function LevelSwitcher({
  levelScope,
  elementaryCount,
  juniorCount,
  locked = false,
  onChangeLevel,
}: LevelSwitcherProps) {
  const [copied, setCopied] = useState(false);
  const levelMeta = getLevelMeta(levelScope);

  if (locked) {
    return (
      <div
        role="status"
        className="no-print mb-4 rounded-2xl border border-[#e3d9c5] bg-[#fbf8f1] px-4 py-2.5 text-xs font-bold text-[#0e5263] flex flex-wrap items-center justify-between gap-2"
      >
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#c84b31]" />
          作答中，組別先固定在 {levelMeta.icon} {levelMeta.label}
        </span>
        <span className="text-slate-600 font-semibold">做完或退出這一回就可以換組別</span>
      </div>
    );
  }

  const counts: Record<LevelScope, number> = {
    elementary: elementaryCount,
    junior: juniorCount,
    all: elementaryCount + juniorCount,
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(buildLevelShareUrl(siteBaseUrl(), levelScope));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="組別切換"
      className="no-print mb-5 rounded-2xl border border-[#e2d7c2] bg-white/95 shadow-xs px-4 py-3.5 sm:px-5 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[#0e5263] whitespace-nowrap">📚 競賽組別</span>
          <div
            role="group"
            aria-label="選擇國小組、國中組或跨組挑戰"
            className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#f2ece0] border border-[#e3d9c5]"
          >
            {LEVEL_OPTIONS.map((opt) => {
              const active = levelScope === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeLevel(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition inline-flex items-center gap-1.5 ${
                    active
                      ? opt.value === 'junior'
                        ? 'bg-[#c84b31] text-white shadow-xs'
                        : 'bg-[#0e5263] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/80 hover:text-[#0e5263]'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                  <span
                    className={`text-[11px] font-extrabold px-1.5 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {counts[opt.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#fdf0ec] hover:bg-[#fae2db] border border-[#f2b8a8] text-[#c84b31] text-xs font-bold cursor-pointer transition"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
          <span>{copied ? '已複製連結' : `複製${levelMeta.label}連結`}</span>
        </button>
      </div>

      <div className="pt-2 border-t border-[#efe8da] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="font-bold text-[#0e5263]">
          🎵 考卷一律標本調，入聲字（-p/-t/-k/-h 結尾）只有第 4 調和第 8 調
        </span>
        <span>{levelMeta.description}</span>
      </div>
    </section>
  );
}
