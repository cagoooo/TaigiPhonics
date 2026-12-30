/** 臺灣台語羅馬字拼音（臺羅）引擎：依教育部《臺灣台語羅馬字拼音方案》 */

export type ToneNumber = 1 | 2 | 3 | 4 | 5 | 7 | 8;

export interface ToneSpec {
  tone: ToneNumber;
  /** 按鈕上顯示的調號 */
  mark: string;
  label: string;
  /** 教學常用的例字 */
  example: string;
  entering: boolean;
}

export const TONES: ToneSpec[] = [
  { tone: 1, mark: '', label: '第 1 調・陰平', example: '衫 sann', entering: false },
  { tone: 2, mark: 'ˊ', label: '第 2 調・陰上', example: '短 té', entering: false },
  { tone: 3, mark: 'ˋ', label: '第 3 調・陰去', example: '褲 khòo', entering: false },
  { tone: 5, mark: 'ˆ', label: '第 5 調・陽平', example: '人 lâng', entering: false },
  { tone: 7, mark: 'ˉ', label: '第 7 調・陽去', example: '鼻 phīnn', entering: false },
  { tone: 4, mark: '', label: '第 4 調・陰入', example: '闊 khuah', entering: true },
  { tone: 8, mark: 'ˈ', label: '第 8 調・陽入', example: '直 ti̍t', entering: true },
];

const COMBINING: Partial<Record<ToneNumber, string>> = {
  2: '\u0301',
  3: '\u0300',
  5: '\u0302',
  7: '\u0304',
  8: '\u030d',
};
const COMBINING_TO_TONE = new Map(
  Object.entries(COMBINING).map(([tone, mark]) => [mark, Number(tone) as ToneNumber]),
);

export const TAILO_INITIALS = [
  'p', 'ph', 'b', 'm',
  't', 'th', 'n', 'l',
  'k', 'kh', 'g', 'ng', 'h',
  'ts', 'tsh', 's', 'j',
] as const;

export type FinalGroup = 'open' | 'nasal' | 'entering';

export const TAILO_FINALS: Record<FinalGroup, readonly string[]> = {
  open: [
    'a', 'i', 'u', 'e', 'oo', 'o',
    'ai', 'au', 'ia', 'iu', 'io', 'iau', 'ua', 'ui', 'ue', 'uai',
  ],
  nasal: [
    'ann', 'inn', 'enn', 'onn', 'ainn', 'iann', 'iunn', 'iaunn', 'uann', 'uinn', 'uainn',
    'am', 'im', 'om', 'iam', 'an', 'in', 'un', 'ian', 'uan',
    'ang', 'ing', 'ong', 'iang', 'iong', 'uang', 'm', 'ng',
  ],
  entering: [
    'ap', 'ip', 'op', 'iap', 'at', 'it', 'ut', 'iat', 'uat', 'ak', 'ik', 'ok', 'iak', 'iok',
    'ah', 'ih', 'uh', 'eh', 'oh', 'ooh', 'auh', 'iah', 'iuh', 'ioh', 'iauh', 'uah', 'uih', 'ueh',
    'annh', 'innh', 'ennh', 'iannh', 'mh', 'ngh',
  ],
};

const ALL_FINALS = new Set<string>([
  ...TAILO_FINALS.open,
  ...TAILO_FINALS.nasal,
  ...TAILO_FINALS.entering,
  // 少見但方案裡有的韻母：拼組鍵盤不放，驗證時要認得
  'aunn', 'ionn', 'uenn', 'onnh', 'ainnh', 'aunnh', 'iaunnh', 'iunnh', 'uannh', 'uainnh', 'uinnh', 'uennh', 'aih', 'uaih', 'uak', 'iop',
]);
const INITIALS_BY_LENGTH = [...TAILO_INITIALS].sort((a, b) => b.length - a.length);

export interface TailoSyllable {
  initial: string;
  final: string;
  tone: ToneNumber;
}

export function isEnteringBase(base: string): boolean {
  return /[ptkh]$/.test(base.trim().toLowerCase());
}

function splitBase(base: string): { initial: string; final: string } | null {
  if (ALL_FINALS.has(base)) return { initial: '', final: base };
  for (const initial of INITIALS_BY_LENGTH) {
    const final = base.slice(initial.length);
    if (base.startsWith(initial) && ALL_FINALS.has(final)) return { initial, final };
  }
  return null;
}

/** 拆解一個音節；調號或句尾數字（例：lau7）都認得，不是合法臺羅就回傳 null */
export function parseTailo(raw: string): TailoSyllable | null {
  let base = '';
  let tone: ToneNumber | null = null;
  for (const ch of raw.trim().toLowerCase().normalize('NFD')) {
    const marked = COMBINING_TO_TONE.get(ch);
    if (marked) {
      if (tone) return null;
      tone = marked;
    } else if (/[1-57-8]/.test(ch)) {
      if (tone) return null;
      tone = Number(ch) as ToneNumber;
    } else if (/[a-z]/.test(ch)) {
      base += ch;
    } else {
      return null;
    }
  }
  const parts = splitBase(base);
  if (!parts) return null;
  const entering = isEnteringBase(base);
  const finalTone: ToneNumber = tone ?? (entering ? 4 : 1);
  if (entering !== (finalTone === 4 || finalTone === 8)) return null;
  return { ...parts, tone: finalTone };
}

/** 調號要標在哪個字母：a > oo 的第一個 o > e／o > iu 標 u、ui 標 i > m、ng 標 n */
function toneIndex(final: string): number {
  for (const key of ['a', 'oo', 'e', 'o']) {
    const i = final.indexOf(key);
    if (i >= 0) return i;
  }
  if (final.includes('iu')) return final.indexOf('u');
  if (final.includes('ui')) return final.indexOf('i');
  const vowel = final.search(/[iu]/);
  return vowel >= 0 ? vowel : final.search(/[mn]/);
}

export function assembleTailo(initial: string, final: string, tone: ToneNumber): string {
  if (!final) return initial;
  const mark = COMBINING[tone];
  if (!mark) return `${initial}${final}`;
  const at = toneIndex(final) + 1;
  return `${initial}${final.slice(0, at)}${mark}${final.slice(at)}`.normalize('NFC');
}

/** 統一寫法：轉小寫、數字調換成調號；看不懂的內容只整理空白，不亂改 */
export function normalizeTailo(raw: string): string {
  const text = raw.trim().toLowerCase().normalize('NFC');
  if (!/\d$/.test(text)) return text;
  const syl = parseTailo(text);
  return syl ? assembleTailo(syl.initial, syl.final, syl.tone) : text;
}

/** 比對答案；調號標錯位置算錯（和正式比賽一樣） */
export function compareTailo(a: string, b: string): boolean {
  return normalizeTailo(a) === normalizeTailo(b);
}

/** 合法臺羅，而且調號位置正確 */
export function isValidTailo(raw: string): boolean {
  const syl = parseTailo(raw);
  return !!syl && assembleTailo(syl.initial, syl.final, syl.tone) === raw.trim().toLowerCase().normalize('NFC');
}

/** 依韻尾列出可以用的聲調：-p -t -k -h 結尾只有第 4、8 調 */
export function getTonesForFinal(final: string): ToneSpec[] {
  const entering = isEnteringBase(final);
  return TONES.filter((t) => t.entering === entering);
}
