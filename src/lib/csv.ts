import type { GradeLevel, Question, QuestionCategory, QuestionType } from '../types';
import { QUESTION_CATEGORIES } from './category';
import { normalizeTailo } from './tailo';

function escapeCsvCell(v: string | number | undefined): string {
  const s = String(v ?? '');
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportQuestionsToCsv(questions: Question[]): string {
  const header = [
    'id', 'level', 'type', 'category', 'difficulty',
    'phrase', 'targetChar', 'answer', 'choice2', 'choice3', 'choice4',
    'definition', 'explanation', 'strokeTip', 'word', 'wordTailo', 'entryId',
  ];
  const rows = questions.map((q) => {
    const wrong = q.choices.filter((c) => c !== q.answer);
    return [
      q.id,
      q.level,
      q.type,
      q.category,
      q.difficulty,
      q.phrase,
      q.targetChar,
      q.answer,
      wrong[0] || '',
      wrong[1] || '',
      wrong[2] || '',
      q.definition,
      q.explanation,
      q.strokeTip || '',
      q.word,
      q.wordTailo,
      q.entryId || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return `\uFEFF${header.join(',')}\n${rows.join('\n')}`;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

export function parseCsvToQuestions(csvText: string): { questions: Question[]; errors: string[] } {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { questions: [], errors: ['CSV 內容至少需包含標題列與 1 筆題目'] };
  }
  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const idx = (name: string) => headers.indexOf(name);
  const questions: Question[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const get = (name: string) => (idx(name) >= 0 ? (cols[idx(name)] || '').trim() : '');
    const phrase = get('phrase');
    const type: QuestionType = get('type') === 'shape' ? 'shape' : 'sound';
    // 臺羅欄位可以用數字標調（例：lau7），匯入時自動換成調號
    const tailo = (name: string) => normalizeTailo(get(name));
    const reading = type === 'sound' ? tailo : get;
    const targetChar = type === 'shape' ? tailo('targetChar') : get('targetChar');
    const answer = reading('answer');
    const c2 = reading('choice2');
    const c3 = reading('choice3');
    const c4 = reading('choice4');
    if (!phrase || !targetChar || !answer || !c2 || !c3 || !c4) {
      errors.push(`第 ${i + 1} 列缺少必要欄位（phrase / targetChar / answer / choice2~4）`);
      continue;
    }
    const level: GradeLevel = get('level') === 'junior' ? 'junior' : 'elementary';
    const category = QUESTION_CATEGORIES.find((c) => c === get('category')) ?? ('校本自訂' satisfies QuestionCategory);
    const diffNum = Number(get('difficulty'));
    const difficulty = (diffNum === 1 || diffNum === 2 || diffNum === 3 ? diffNum : 2) as 1 | 2 | 3;
    const word = get('word') || (type === 'shape' ? phrase.replace(/（\s*）/, answer) : phrase);
    questions.push({
      id: get('id') || `TGC${Date.now().toString(36).toUpperCase()}${i}`,
      level,
      type,
      category,
      difficulty,
      phrase,
      targetChar,
      answer,
      choices: [answer, c2, c3, c4],
      definition: get('definition') || '校本補充台語詞彙',
      explanation: get('explanation') || '校本自訂補充題',
      strokeTip: get('strokeTip') || undefined,
      word,
      wordTailo: get('wordTailo') || (type === 'sound' ? answer : targetChar),
      entryId: /^\d+$/.test(get('entryId')) ? get('entryId') : undefined,
      source: '本機自訂題庫',
    });
  }
  return { questions, errors };
}
