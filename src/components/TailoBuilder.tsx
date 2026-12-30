import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  TAILO_FINALS,
  TAILO_INITIALS,
  assembleTailo,
  getTonesForFinal,
  isEnteringBase,
  isValidTailo,
  normalizeTailo,
  parseTailo,
  type FinalGroup,
  type ToneNumber,
} from '../lib/tailo';
import { TailoText } from './TailoText';

interface TailoBuilderProps {
  disabled: boolean;
  onSubmit: (tailo: string) => void;
}

const FINAL_GROUPS: Array<[FinalGroup, string]> = [
  ['open', '母音結尾'],
  ['nasal', '鼻音 -nn/-m/-n/-ng'],
  ['entering', '入聲 -p/-t/-k/-h'],
];

const defaultTone = (final: string): ToneNumber => (isEnteringBase(final) ? 4 : 1);

/** 臺羅拼組鍵盤：聲母＋韻母＋調號，也可以直接打字（lau7 會自動變成 lāu） */
export function TailoBuilder({ disabled, onSubmit }: TailoBuilderProps) {
  const [initial, setInitial] = useState('');
  const [final, setFinal] = useState('');
  const [tone, setTone] = useState<ToneNumber | null>(null);
  const [group, setGroup] = useState<FinalGroup>('open');
  const [typed, setTyped] = useState('');

  const typedSyllable = typed ? parseTailo(typed) : null;
  const built = typed
    ? normalizeTailo(typed)
    : final
      ? assembleTailo(initial, final, tone ?? defaultTone(final))
      : initial;
  const ready = typed ? built !== '' : final !== '';
  const typedWarning = typed !== '' && !isValidTailo(built);

  const toneFinal = typed ? (typedSyllable?.final ?? '') : final;
  const toneInitial = typed ? (typedSyllable?.initial ?? '') : initial;
  const activeTone = typed ? typedSyllable?.tone : final ? (tone ?? defaultTone(final)) : null;

  const clear = () => {
    setInitial('');
    setFinal('');
    setTone(null);
    setTyped('');
  };

  const pickTone = (next: ToneNumber) => {
    if (typedSyllable) {
      setInitial(typedSyllable.initial);
      setFinal(typedSyllable.final);
      setTyped('');
    }
    setTone(next);
  };

  const pickFinal = (sym: string) => {
    const next = final === sym ? '' : sym;
    if (isEnteringBase(next) !== isEnteringBase(final)) setTone(null);
    setTyped('');
    setFinal(next);
  };

  const submit = () => {
    if (ready) onSubmit(built);
  };

  // 送出後把鍵盤收起來，解析才會直接出現在眼前
  if (disabled) {
    return (
      <p className="m-0 text-base font-bold text-slate-700">
        你寫的是 <span className="font-tailo text-2xl font-extrabold text-[#0e5263]">{built}</span>
      </p>
    );
  }

  return (
    <div className="space-y-4 text-left max-w-3xl mx-auto">
      <div className="p-4 rounded-2xl bg-[#fbf8f1] border-2 border-[#0e5263]/30 space-y-2">
        <div className="flex items-end justify-between gap-3">
          <label className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-slate-600 mb-1">
              你拼出的臺羅
            </span>
            <input
              type="text"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={typed || built}
              onChange={(e) => {
                clear();
                setTyped(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder="例：lāu"
              className="tailo-input w-full px-3 py-2 rounded-xl border border-[#d6c9b2] bg-white font-extrabold font-tailo text-[#0e5263] focus:outline-none focus:border-[#0e5263]"
            />
          </label>
          <button
            type="button"
            onClick={clear}
            className="shrink-0 whitespace-nowrap px-3.5 py-3 rounded-xl border border-[#d6c9b2] bg-white text-xs font-bold text-slate-600 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 清除
          </button>
        </div>
        <p role="status" className="text-xs font-semibold text-slate-600 m-0">
          {typedWarning ? (
            <span className="text-[#c84b31]">這樣還不是完整的臺羅音節，檢查一下拼法、韻尾或調號位置</span>
          ) : typed && built !== typed ? (
            <>
              會送出：<span className="font-tailo text-base font-extrabold text-[#0e5263]">{built}</span>
            </>
          ) : (
            <TailoText>用數字也可以標調，例如 lau7 會自動變成 lāu</TailoText>
          )}
        </p>
      </div>

      <div>
        <div className="text-xs font-bold text-slate-600 mb-1">1. 聲母（沒有聲母就跳過）</div>
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
          {TAILO_INITIALS.map((sym) => (
            <button
              key={sym}
              type="button"
              aria-pressed={initial === sym}
              onClick={() => {
                setTyped('');
                setInitial((prev) => (prev === sym ? '' : sym));
              }}
              className={`min-h-12 rounded-xl text-lg font-extrabold font-tailo border cursor-pointer ${
                initial === sym
                  ? 'bg-[#0e5263] text-white border-[#0e5263]'
                  : 'bg-white text-slate-800 border-[#e2d8c5] hover:bg-[#fbf8f1]'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-600">2. 韻母</span>
          <div role="group" aria-label="韻母分類" className="inline-flex flex-wrap gap-1 p-0.5 rounded-lg bg-[#f2ece0]">
            {FINAL_GROUPS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={group === key}
                onClick={() => setGroup(key)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  group === key ? 'bg-[#0e5263] text-white' : 'text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5">
          {TAILO_FINALS[group].map((sym) => (
            <button
              key={sym}
              type="button"
              aria-pressed={final === sym}
              onClick={() => pickFinal(sym)}
              className={`min-h-12 rounded-xl text-lg font-extrabold font-tailo border cursor-pointer ${
                final === sym
                  ? 'bg-[#2d6a4f] text-white border-[#2d6a4f]'
                  : 'bg-white text-slate-800 border-[#e2d8c5] hover:bg-[#fbf8f1]'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs font-bold text-slate-600 mb-1">
          3. 聲調
          {isEnteringBase(toneFinal) ? '（-p/-t/-k/-h 結尾只有第 4、第 8 調）' : '（標本調，不標變調）'}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {getTonesForFinal(toneFinal).map((t) => (
            <button
              key={t.tone}
              type="button"
              aria-pressed={activeTone === t.tone}
              onClick={() => pickTone(t.tone)}
              className={`py-2 px-1 rounded-xl border cursor-pointer ${
                activeTone === t.tone
                  ? 'bg-[#c84b31] text-white border-[#c84b31]'
                  : 'bg-white text-slate-800 border-[#e2d8c5] hover:bg-[#fdf0ec]'
              }`}
            >
              <span className="block text-xl font-extrabold font-tailo">
                {toneFinal ? assembleTailo(toneInitial, toneFinal, t.tone) : t.mark || '不標'}
              </span>
              <span className="block text-xs font-bold">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={submit}
        className="neo-press w-full py-3 rounded-2xl bg-[#0e5263] text-white font-bold text-base disabled:opacity-40 cursor-pointer"
      >
        送出答案 <span className="font-tailo">{ready ? built : '…'}</span>
      </button>
    </div>
  );
}
