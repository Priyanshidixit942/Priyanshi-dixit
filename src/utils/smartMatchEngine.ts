import type {
  ItemCategory,
  ItemLocation,
  LostFoundItem,
  MatchCandidate,
  MatchDecisionRecord,
} from '../types';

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
  'room',
  'desk',
  'misplaced',
  'missing',
]);

const SYNONYMS: Record<string, string> = {
  flask: 'bottle',
  bottles: 'bottle',
  earbuds: 'earphones',
  headphones: 'earphones',
  pendrive: 'usb',
  drive: 'usb',
  notes: 'notebook',
  notebooks: 'notebook',
  register: 'notebook',
  bag: 'backpack',
  rucksack: 'backpack',
  glasses: 'spectacles',
  specs: 'spectacles',
  eyewear: 'spectacles',
  ballpen: 'pen',
  keychain: 'keys',
  key: 'keys',
  id: 'idcard',
  card: 'idcard',
  tiffin: 'lunchbox',
};

const KNOWN_COLORS = [
  'blue',
  'navy',
  'black',
  'white',
  'silver',
  'steel',
  'red',
  'green',
  'charcoal',
  'lavender',
  'purple',
  'pink',
  'yellow',
  'brown',
  'grey',
  'gray',
  'maroon',
  'orange',
  'gold',
  'brass',
];

const KNOWN_BRANDS = [
  'casio',
  'milton',
  'cello',
  'reynolds',
  'parker',
  'boat',
  'sony',
  'jbl',
  'hp',
  'dell',
  'lenovo',
  'sandisk',
  'classmate',
  'wildcraft',
  'skybags',
  'american',
  'titan',
  'fastrack',
  'apple',
  'samsung',
  'realme',
  'xiaomi',
  'redmi',
  'oneplus',
  'nike',
  'puma',
  'adidas',
  'camlin',
  'apsara',
];

const RELATED_CATEGORIES: Partial<Record<ItemCategory, ItemCategory[]>> = {
  'Books and Notes': ['Stationery', 'Documents'],
  Stationery: ['Books and Notes'],
  Electronics: ['Accessories'],
  Accessories: ['Electronics', 'Clothing'],
  Documents: ['ID Cards', 'Books and Notes'],
  'ID Cards': ['Documents', 'Accessories'],
};

const LOCATION_ZONES: Record<ItemLocation, string> = {
  Library: 'academic_core',
  'Academic Block': 'academic_core',
  Classroom: 'academic_core',
  'Seminar Hall': 'academic_core',
  Laboratory: 'labs_wing',
  'Computer Lab': 'labs_wing',
  Cafeteria: 'food_court',
  Canteen: 'food_court',
  Hostel: 'residential',
  'Boys Hostel': 'residential',
  'Girls Hostel': 'residential',
  'Main Gate': 'transit_gate',
  'Bus Stop': 'transit_gate',
  'Parking Area': 'transit_gate',
  Auditorium: 'commons',
  'Sports Ground': 'commons',
  'Administrative Block': 'admin_wing',
  Other: 'other',
};

function normalizeToken(raw: string): string {
  const clean = raw.toLowerCase().trim();
  return SYNONYMS[clean] || clean;
}

export function tokenizeText(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map(normalizeToken)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return new Set(words);
}

export function extractColors(item: Pick<LostFoundItem, 'color' | 'title' | 'description'>): Set<string> {
  const found = new Set<string>();
  const combined = `${item.color || ''} ${item.title} ${item.description}`.toLowerCase();
  for (const color of KNOWN_COLORS) {
    if (new RegExp(`\\b${color}\\b`).test(combined)) {
      found.add(color === 'gray' ? 'grey' : color);
    }
  }
  if (item.color?.trim()) {
    for (const part of item.color.toLowerCase().split(/[\s,/]+/)) {
      if (part.length >= 3) found.add(part === 'gray' ? 'grey' : part);
    }
  }
  return found;
}

export function extractBrands(item: Pick<LostFoundItem, 'brand' | 'title' | 'description'>): Set<string> {
  const found = new Set<string>();
  const combined = `${item.brand || ''} ${item.title} ${item.description}`.toLowerCase();
  for (const brand of KNOWN_BRANDS) {
    if (new RegExp(`\\b${brand}\\b`).test(combined)) {
      found.add(brand);
    }
  }
  if (item.brand?.trim()) {
    for (const part of item.brand.toLowerCase().split(/[\s,/]+/)) {
      if (part.length >= 2) found.add(part);
    }
  }
  return found;
}

export function computePairScore(
  source: LostFoundItem,
  target: LostFoundItem
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  // 1. Item name & title similarity (up to 28 pts)
  const srcTitleLower = source.title.trim().toLowerCase();
  const tgtTitleLower = target.title.trim().toLowerCase();
  const srcTitleTokens = tokenizeText(source.title);
  const tgtTitleTokens = tokenizeText(target.title);

  if (
    srcTitleLower.length >= 4 &&
    tgtTitleLower.length >= 4 &&
    (srcTitleLower.includes(tgtTitleLower) || tgtTitleLower.includes(srcTitleLower))
  ) {
    score += 28;
    reasons.push('Closely matching item title');
  } else if (srcTitleTokens.size > 0 && tgtTitleTokens.size > 0) {
    let overlap = 0;
    for (const tok of srcTitleTokens) {
      if (tgtTitleTokens.has(tok)) overlap += 1;
    }
    if (overlap > 0) {
      const ratio = overlap / Math.max(srcTitleTokens.size, tgtTitleTokens.size);
      score += Math.round(Math.min(28, 10 + ratio * 18));
      reasons.push('Matching item name keywords');
    }
  }

  // 2. Category match (up to 20 pts)
  if (source.category === target.category) {
    score += 20;
    reasons.push(`Same category (${source.category})`);
  } else if (RELATED_CATEGORIES[source.category]?.includes(target.category)) {
    score += 9;
    reasons.push('Related category');
  }

  // 3. Colour match (up to 14 pts)
  const srcColors = extractColors(source);
  const tgtColors = extractColors(target);
  const sharedColors: string[] = [];
  for (const c of srcColors) {
    if (tgtColors.has(c)) sharedColors.push(c);
  }
  if (sharedColors.length > 0) {
    score += 14;
    reasons.push(`Same colour (${sharedColors.join(', ')})`);
  }

  // 4. Brand match (up to 12 pts)
  const srcBrands = extractBrands(source);
  const tgtBrands = extractBrands(target);
  const sharedBrands: string[] = [];
  for (const b of srcBrands) {
    if (tgtBrands.has(b)) sharedBrands.push(b);
  }
  if (sharedBrands.length > 0) {
    score += 12;
    reasons.push(`Matching brand (${sharedBrands.join(', ')})`);
  }

  // 5. Description keywords (up to 12 pts)
  const srcDesc = tokenizeText(`${source.title} ${source.description}`);
  const tgtDesc = tokenizeText(`${target.title} ${target.description}`);
  let sharedDesc = 0;
  for (const tok of srcDesc) {
    if (tgtDesc.has(tok)) sharedDesc += 1;
  }
  if (sharedDesc >= 2) {
    const descRatio = sharedDesc / Math.max(1, Math.min(srcDesc.size, tgtDesc.size));
    score += Math.round(Math.min(12, 4 + descRatio * 8));
    reasons.push(`${sharedDesc} shared description keywords`);
  }

  // 6. Campus location & nearby zone (up to 10 pts)
  if (source.location === target.location) {
    score += 10;
    reasons.push(`Same campus location (${source.location})`);
  } else if (
    LOCATION_ZONES[source.location] &&
    LOCATION_ZONES[source.location] === LOCATION_ZONES[target.location]
  ) {
    score += 6;
    reasons.push(`Nearby campus zone (${target.location})`);
  }

  // 7. Date proximity (up to 4 pts)
  const srcTime = new Date(source.created_at).getTime();
  const tgtTime = new Date(target.created_at).getTime();
  if (Number.isFinite(srcTime) && Number.isFinite(tgtTime)) {
    const diffDays = Math.abs(srcTime - tgtTime) / (1000 * 60 * 60 * 24);
    if (diffDays <= 2) {
      score += 4;
      reasons.push('Reported within 2 days');
    } else if (diffDays <= 7) {
      score += 2;
      reasons.push('Reported same week');
    } else if (diffDays <= 14) {
      score += 1;
    }
  }

  return {
    score: Math.min(100, Math.round(score)),
    reasons,
  };
}

export const STRONG_MATCH_THRESHOLD = 60;
export const SUGGESTED_MATCH_THRESHOLD = 30;

export function findSmartMatchesForItem(
  item: LostFoundItem,
  allItems: LostFoundItem[],
  decisions: MatchDecisionRecord[],
  options?: { includeDismissed?: boolean }
): MatchCandidate[] {
  if (item.status === 'Archived') return [];

  const oppositeType = item.type === 'Lost' ? 'Found' : 'Lost';
  const results: MatchCandidate[] = [];

  for (const candidate of allItems) {
    if (candidate.id === item.id) continue;
    if (candidate.type !== oppositeType) continue;
    if (candidate.status === 'Archived') continue;

    // College scoping when both specify a college
    if (
      item.college &&
      candidate.college &&
      item.college.trim().toLowerCase() !== candidate.college.trim().toLowerCase()
    ) {
      continue;
    }

    const lostItemId = item.type === 'Lost' ? item.id : candidate.id;
    const foundItemId = item.type === 'Found' ? item.id : candidate.id;

    const existingDecision = decisions.find(
      (d) => d.lost_item_id === lostItemId && d.found_item_id === foundItemId
    );
    const decisionStatus = existingDecision?.status || 'pending';

    if (decisionStatus === 'dismissed' && !options?.includeDismissed) {
      continue;
    }

    const { score, reasons } = computePairScore(item, candidate);

    if (decisionStatus === 'confirmed' || score >= SUGGESTED_MATCH_THRESHOLD) {
      results.push({
        matchedItem: candidate,
        lostItemId,
        foundItemId,
        score: decisionStatus === 'confirmed' ? Math.max(score, 85) : score,
        reasons:
          reasons.length > 0
            ? reasons
            : ['Verified by Help-Desk Authority'],
        isStrongMatch:
          decisionStatus === 'confirmed' || score >= STRONG_MATCH_THRESHOLD,
        decisionStatus,
      });
    }
  }

  return results.sort((a, b) => {
    if (a.decisionStatus === 'confirmed' && b.decisionStatus !== 'confirmed') return -1;
    if (b.decisionStatus === 'confirmed' && a.decisionStatus !== 'confirmed') return 1;
    return b.score - a.score;
  });
}

export function findAllStrongPendingMatches(
  allItems: LostFoundItem[],
  decisions: MatchDecisionRecord[]
): Array<{
  lostItem: LostFoundItem;
  foundItem: LostFoundItem;
  score: number;
  reasons: string[];
}> {
  const lostItems = allItems.filter(
    (i) => i.type === 'Lost' && i.status === 'Active'
  );
  const foundItems = allItems.filter(
    (i) => i.type === 'Found' && i.status === 'Active'
  );
  const pairs: Array<{
    lostItem: LostFoundItem;
    foundItem: LostFoundItem;
    score: number;
    reasons: string[];
  }> = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      if (
        lost.college &&
        found.college &&
        lost.college.trim().toLowerCase() !== found.college.trim().toLowerCase()
      ) {
        continue;
      }
      const decided = decisions.find(
        (d) => d.lost_item_id === lost.id && d.found_item_id === found.id
      );
      if (decided) continue;

      const { score, reasons } = computePairScore(lost, found);
      if (score >= STRONG_MATCH_THRESHOLD) {
        pairs.push({ lostItem: lost, foundItem: found, score, reasons });
      }
    }
  }

  return pairs.sort((a, b) => b.score - a.score);
}
