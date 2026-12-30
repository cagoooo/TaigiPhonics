import { useState } from 'react';
import { CheckCircle2, XCircle, Sparkles, RotateCcw, ExternalLink } from 'lucide-react';
import { AudioPlayButton } from './AudioPlayButton';
import type { LevelScope, ReadingTwinPair } from '../types';
import { READING_TWIN_PAIRS } from '../data/readingTwinPairs';
import { getMoeEntryUrl } from '../data/moeReference';
import { splitPhrase } from '../lib/phrase';
import { shuffleArray, withShuffledChoices } from '../data/questions';
import { filterByLevel, getLevelMeta } from '../lib/level';
import { playCorrectFx, playWrongFx } from '../lib/soundFx';
import { TailoText } from './TailoText';

interface ReadingTwinDrillProps {
  levelScope: LevelScope;
  onExit: () => void;
  onFinish?: (correctPairs: number, totalPairs: number, durationSec: number) => void;
}

function buildRound(levelScope: LevelScope): ReadingTwinPair[] {
  const pool = filterByLevel(READING_TWIN_PAIRS, levelScope);
  return shuffleArray(pool).slice(0, 10).map(withShuffledChoices);
}

function highlightTarget(phrase: string, char: string, targetIndex: number) {
  const parts = splitPhrase(phrase, char, targetIndex);
  if (!parts) return phrase;
  return (
    <>
      {parts[0]}
      <span className="inline-block mx-0.5 px-2 py-0.5 rounded-xl bg-[#fdf0ec] text-[#c84b31] border-2 border-[#c84b31]">
        {parts[1]}
      </span>
      {parts[2]}
    </>
  );
}

export function ReadingTwinDrill({ levelScope, onExit, onFinish }: ReadingTwinDrillProps) {
  const [pairs, setPairs] = useState<ReadingTwinPair[]>(() => buildRound(levelScope));
  const levelLabel = getLevelMeta(levelScope).label;
  const [idx, setIdx] = useState(0);
  const [pickA, setPickA] = useState('');
  const [pickB, setPickB] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongPairs, setWrongPairs] = useState<ReadingTwinPair[]>([]);
  const [done, setDone] = useState(false);
  const [startTs, setStartTs] = useState(() => Date.now());

  const pair = pairs[idx];

  const resetRound = (nextPairs: ReadingTwinPair[]) => {
    setPairs(nextPairs.map(withShuffledChoices));
    setIdx(0);
    setPickA('');
    setPickB('');
    setChecked(false);
    setScore(0);
    setWrongPairs([]);
    setDone(false);
    setStartTs(Date.now());
  };

  const handleCheck = () => {
    if (!pair || !pickA || !pickB || checked) return;
    const ok = pickA === pair.a.answer && pickB === pair.b.answer;
    setChecked(true);
    if (ok) {
      setScore((s) => s + 1);
      playCorrectFx();
    } else {
      setWrongPairs((prev) => (prev.some((p) => p.id === pair.id) ? prev : [...prev, pair]));
      playWrongFx();
    }
  };

  const handleNext = () => {
    if (idx + 1 < pairs.length) {
      setIdx(idx + 1);
      setPickA('');
      setPickB('');
      setChecked(false);
    } else {
      const durationSec = Math.max(1, Math.floor((Date.now() - startTs) / 1000));
      setDone(true);
      onFinish?.(score, pairs.length, durationSec);
    }
  };

  if (done) {
    const pct = Math.round((score / Math.max(1, pairs.length)) * 100);
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="paper-card p-7 text-center space-y-5">
          <div className="text-5xl">{pct >= 85 ? '🏆' : '🌟'}</div>
          <h2 className="text-2xl font-extrabold text-[#0e5263]">同字不同音對決完成！</h2>
          <p className="text-sm text-slate-600">
            本次共挑戰 <strong>{pairs.length} 組</strong>，兩邊都答對的有{' '}
            <strong className="text-[#2d6a4f]">{score} 組（{pct}%）</strong>！
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {wrongPairs.length > 0 && (
              <button
                type="button"
                onClick={() => resetRound(wrongPairs)}
                className="neo-press px-6 py-2.5 rounded-full bg-[#c84b31] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> 立刻重練剛錯的 {wrongPairs.length} 組
              </button>
            )}
            <button
              type="button"
              onClick={() => resetRound(buildRound(levelScope))}
              className="neo-press px-6 py-2.5 rounded-full bg-[#2d6a4f] text-white text-sm font-bold cursor-pointer"
            >
              🎲 再練一回新題目
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-6 py-2.5 rounded-full border border-[#d6c9b2] bg-white text-[#0e5263] text-sm font-bold cursor-pointer"
            >
              回到實戰道場
            </button>
          </div>
        </div>

        {wrongPairs.length > 0 && (
          <div className="paper-card p-5 space-y-3">
            <h3 className="font-extrabold text-[#c84b31] text-base">
              📕 這次答錯的組（共 {wrongPairs.length} 組）
            </h3>
            <div className="space-y-2.5">
              {wrongPairs.map((wp) => (
                <div
                  key={wp.id}
                  className="p-3.5 rounded-2xl bg-[#fdfaf5] border border-[#e3d9c5] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#fdf0ec] text-[#c84b31] text-xs font-extrabold font-kai">
                      {wp.char}
                    </span>
                    <span className="font-kai text-base font-bold text-[#0e5263]">
                      {wp.a.phrase}（<span className="font-tailo">{wp.a.answer}</span>）
                    </span>
                    <AudioPlayButton entryId={wp.a.entryId} label="聽A" compact />
                    <span className="text-xs text-slate-400">vs</span>
                    <span className="font-kai text-base font-bold text-[#0e5263]">
                      {wp.b.phrase}（<span className="font-tailo">{wp.b.answer}</span>）
                    </span>
                    <AudioPlayButton entryId={wp.b.entryId} label="聽B" compact />
                  </div>
                  <p className="text-xs text-slate-700 m-0">💡 <TailoText>{wp.memoryTip}</TailoText></p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!pair) return null;
  const okA = pickA === pair.a.answer;
  const okB = pickB === pair.b.answer;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="paper-card px-5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 whitespace-nowrap px-3 py-1 rounded-full bg-[#0e5263] text-white text-xs font-extrabold">
            第 {idx + 1} / {pairs.length} 組
          </span>
          <span className="text-sm font-bold text-[#0e5263]">
            🎵 {levelLabel}・同字不同音對決
          </span>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full border border-[#d6c9b2] text-xs font-bold text-slate-600 hover:bg-[#f2ece0] cursor-pointer"
        >
          返回道場
        </button>
      </div>

      <div className="paper-card p-6 lg:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-xs font-bold text-slate-500">
            同一個字在這兩個詞裡讀音不一樣，先憑記憶選出兩邊的臺羅，確認答案後就可以聽發音
          </div>
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#fbf8f1] border-2 border-[#c84b31] font-kai text-5xl font-bold text-[#0e5263] shadow-xs">
            {pair.char}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { label: '詞語 A', side: pair.a, pick: pickA, setPick: setPickA },
            { label: '詞語 B', side: pair.b, pick: pickB, setPick: setPickB },
          ].map(({ label, side, pick, setPick }) => (
            <div key={label} className="p-5 rounded-2xl bg-[#fbf8f1] border-2 border-[#e3d9c5] space-y-4">
              <div className="text-center space-y-1.5">
                <span className="text-xs font-extrabold text-slate-500">{label}</span>
                <div className="font-kai text-3xl lg:text-4xl font-bold text-[#0e5263]">
                  {highlightTarget(side.phrase, pair.char, side.targetIndex)}
                </div>
                <div className="text-xs text-slate-500">詞義：{side.meaning}</div>
                {checked && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <span className="text-xs font-bold text-[#2d6a4f] font-tailo">
                      全詞：{side.wordTailo}（正解 {side.answer}）
                    </span>
                    <AudioPlayButton entryId={side.entryId} label="聽發音" compact />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {pair.choices.map((c) => {
                  let cls = 'bg-white border-[#d6c9b2] text-[#0e5263] hover:border-[#0e5263]';
                  if (checked) {
                    if (c === side.answer) cls = 'bg-[#eaf5ef] border-[#2d6a4f] text-[#1b4332]';
                    else if (pick === c) cls = 'bg-[#fdf0ec] border-[#c84b31] text-[#9b2c1a]';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  } else if (pick === c) {
                    cls = 'bg-[#0e5263] border-[#0e5263] text-white';
                  }
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={checked}
                      onClick={() => setPick(c)}
                      className={`py-3 rounded-xl border-2 font-tailo text-xl font-extrabold cursor-pointer transition ${cls}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {!checked ? (
          <div className="text-center">
            <button
              type="button"
              disabled={!pickA || !pickB}
              onClick={handleCheck}
              className="neo-press px-8 py-3 rounded-full bg-[#0e5263] text-white font-bold text-base disabled:opacity-40 cursor-pointer"
            >
              確認答案
            </button>
          </div>
        ) : (
          <div
            className={`p-5 rounded-2xl border-2 space-y-3 ${
              okA && okB ? 'bg-[#eaf5ef] border-[#95d5b2]' : 'bg-[#fdf0ec] border-[#f2b8a8]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold text-base">
                {okA && okB ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#2d6a4f]" />
                    <span className="text-[#1b4332]">兩邊都對！這組讀音你分清楚了</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#c84b31]" />
                    <span className="text-[#9b2c1a]">
                      記起來！{pair.a.phrase} 讀「{pair.a.answer}」，{pair.b.phrase} 讀「{pair.b.answer}」
                    </span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <a
                  href={getMoeEntryUrl(pair.a.entryId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#d6c9b2] text-xs font-bold text-[#0e5263] inline-flex items-center gap-1"
                >
                  查「{pair.a.phrase}」 <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={getMoeEntryUrl(pair.b.entryId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#d6c9b2] text-xs font-bold text-[#0e5263] inline-flex items-center gap-1"
                >
                  查「{pair.b.phrase}」 <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div className="text-sm font-bold text-[#0e5263] flex items-start gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
              <span>記法：<TailoText>{pair.memoryTip}</TailoText></span>
            </div>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="neo-press px-6 py-2.5 rounded-full bg-[#0e5263] text-white text-sm font-bold cursor-pointer"
              >
                {idx + 1 < pairs.length ? '下一組 →' : '看本次成績 🏆'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
