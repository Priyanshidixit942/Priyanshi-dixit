import type { ItemCategory, LostFoundItem } from '../types';

export interface DuplicateCandidate {
  item: LostFoundItem;
  score: number;
  reason: string;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'was',
  'were',
  'near',
  'from',
  'that',
  'this',
  'have',
  'been',
  'into',
  'lost',
  'found',
  'item',
  'campus',
  'college',
  'left',
  'table',
]);

function tokenize(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(tokens);
}

/**
 * Checks active items for similar title, category, and description keywords
 * before submitting a new item report.
 */
export function findPotentialDuplicates(
  title: string,
  category: ItemCategory,
  description: string,
  existingItems: LostFoundItem[]
): DuplicateCandidate[] {
  const cleanTitle = title.trim().toLowerCase();
  const titleTokens = tokenize(title);
  const descTokens = tokenize(`${title} ${description}`);

  if (cleanTitle.length < 3 && descTokens.size === 0) return [];

  const matches: DuplicateCandidate[] = [];

  for (const item of existingItems) {
    if (item.status !== 'Active') continue;

    const existingTitleLower = item.title.trim().toLowerCase();
    const existingTitleTokens = tokenize(item.title);
    const existingCombinedTokens = tokenize(`${item.title} ${item.description}`);

    let score = 0;
    const reasons: string[] = [];

    if (
      cleanTitle.length >= 4 &&
      (existingTitleLower.includes(cleanTitle) ||
        cleanTitle.includes(existingTitleLower))
    ) {
      score += 0.55;
      reasons.push('Similar title');
    } else if (titleTokens.size > 0 && existingTitleTokens.size > 0) {
      let overlap = 0;
      for (const tok of titleTokens) {
        if (existingTitleTokens.has(tok)) overlap += 1;
      }
      const titleRatio = overlap / Math.max(titleTokens.size, existingTitleTokens.size);
      if (titleRatio >= 0.4) {
        score += titleRatio * 0.55;
        reasons.push('Matching title keywords');
      }
    }

    if (item.category === category) {
      score += 0.2;
      reasons.push(`Same category (${category})`);
    }

    if (descTokens.size > 0 && existingCombinedTokens.size > 0) {
      let shared = 0;
      for (const tok of descTokens) {
        if (existingCombinedTokens.has(tok)) shared += 1;
      }
      const descRatio =
        shared / Math.min(descTokens.size, existingCombinedTokens.size);
      if (shared >= 2 && descRatio >= 0.3) {
        score += Math.min(0.35, descRatio * 0.4);
        reasons.push('Similar description details');
      }
    }

    if (score >= 0.48 && reasons.length > 0) {
      matches.push({
        item,
        score: Math.min(1, Number(score.toFixed(2))),
        reason: reasons.join(' · '),
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 3);
}
