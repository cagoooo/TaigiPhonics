import type { GradeLevel, LevelScope } from '../types';

export interface LevelMeta {
  value: LevelScope;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  paperTitle: string;
  paperAnswerTitle: string;
}

const paper = (label: string) => ({
  paperTitle: `臺灣台語字音字形 200 題模擬卷（${label}）`,
  paperAnswerTitle: `臺灣台語字音字形 200 題模擬卷（${label}・解答）`,
});

export const LEVEL_META: Record<LevelScope, LevelMeta> = {
  elementary: {
    value: 'elementary',
    label: '國小組',
    shortLabel: '國小',
    icon: '🏫',
    description: '每天會講到的台語詞，先把常用字和臺羅調號練穩，適合國小學生組打底',
    ...paper('國小組'),
  },
  junior: {
    value: 'junior',
    label: '國中組',
    shortLabel: '國中',
    icon: '🎓',
    description: '較少見的詞、文白異讀和俗諺比較多，適合國中學生組進階練習',
    ...paper('國中組'),
  },
  all: {
    value: 'all',
    label: '跨組挑戰',
    shortLabel: '跨組',
    icon: '🔥',
    description: '國小組和國中組混在一起抽題，適合校隊衝刺加練，也適合老師和家長自己練',
    ...paper('跨組'),
  },
};

export const LEVEL_OPTIONS: LevelMeta[] = [LEVEL_META.elementary, LEVEL_META.junior, LEVEL_META.all];

export function isLevelScope(v: string | null | undefined): v is LevelScope {
  return v === 'elementary' || v === 'junior' || v === 'all';
}

export function parseLevelFromSearch(search: string): LevelScope | null {
  const v = new URLSearchParams(search).get('level')?.trim().toLowerCase();
  return isLevelScope(v) ? v : null;
}

export function filterByLevel<T extends { level?: GradeLevel }>(items: T[], scope: LevelScope): T[] {
  return scope === 'all' ? items : items.filter((item) => (item.level ?? 'elementary') === scope);
}

export function getLevelMeta(scope: LevelScope): LevelMeta {
  return LEVEL_META[scope];
}

export function buildLevelShareUrl(baseUrl: string, level: LevelScope): string {
  const url = new URL(baseUrl);
  url.searchParams.set('level', level);
  return url.toString();
}

export function siteBaseUrl(): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  return url.toString();
}
