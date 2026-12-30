export type QuestionType = 'sound' | 'shape';

/** 題目所屬學程組別 */
export type GradeLevel = 'elementary' | 'junior';

/** 使用者目前切換的訓練組別範圍 */
export type LevelScope = 'elementary' | 'junior' | 'all';

export type QuestionCategory =
  | '文白異讀辨讀'
  | '入聲韻尾辨析'
  | '聲母鼻音辨析'
  | '本調調號辨析'
  | '台語特色用字'
  | '生活台語正字'
  | '俗諺文化詞彙'
  | '校本自訂';

export interface Question {
  id: string;
  type: QuestionType;
  level: GradeLevel;
  category: QuestionCategory;
  difficulty: 1 | 2 | 3;
  /** 字音題放完整台語詞語；字形題以（　）標出待寫單字 */
  phrase: string;
  /** 字音題為目標漢字；字形題為目標字的臺羅（本調） */
  targetChar: string;
  targetIndex?: number;
  /** 字音題為正確臺羅（本調）；字形題為正確漢字 */
  answer: string;
  choices: string[];
  /** 教育部《臺灣台語常用詞辭典》釋義原文 */
  definition: string;
  explanation: string;
  strokeTip?: string;
  /** 教育部辭典詞目編號：用來連到詞條頁與播放官方錄音 */
  entryId?: string;
  /** 完整詞語 */
  word: string;
  /** 整個詞的臺羅（本調，辭典原文） */
  wordTailo: string;
  source: string;
}

export interface ReadingTwinSide {
  phrase: string;
  targetIndex: number;
  answer: string;
  meaning: string;
  wordTailo: string;
  entryId: string;
}

/** 同一個字在不同詞裡讀音不同 */
export interface ReadingTwinPair {
  id: string;
  level: GradeLevel;
  char: string;
  a: ReadingTwinSide;
  b: ReadingTwinSide;
  choices: string[];
  memoryTip: string;
}

export interface ShapeTwinSide {
  phrase: string;
  tailo: string;
  answer: string;
  meaning: string;
  word: string;
  wordTailo: string;
  entryId: string;
}

/** 讀音相同、用字不同 */
export interface ShapeTwinPair {
  id: string;
  level: GradeLevel;
  pairLabel: string;
  a: ShapeTwinSide;
  b: ShapeTwinSide;
  choices: string[];
  memoryTip: string;
}

export interface WrongWordEntry {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  nextReviewAt: string;
  lastWrongAt: string;
  status: 'active' | 'mastered';
}

export type PracticeMode =
  | 'quick'
  | 'mock200'
  | 'paper200'
  | 'tailoBuild'
  | 'strokeDrill'
  | 'wrongReview'
  | 'readingTwin'
  | 'shapeTwin';

export interface PracticeRecord {
  recordId: string;
  timestamp: string;
  mode: PracticeMode;
  soundCorrect: number;
  soundTotal: number;
  shapeCorrect: number;
  shapeTotal: number;
  score: number;
  durationSec: number;
  speedQpm: number;
  wrongIds: string[];
}

export interface PrintJobConfig {
  kind: 'mock200' | 'answer200' | 'wrongSheet' | 'customQuiz';
  title: string;
  subtitle?: string;
  questions: Question[];
  showAnswers: boolean;
  studentLabel?: string;
  headerOrg?: string;
  layout?: 'horizontal' | 'vertical';
}
