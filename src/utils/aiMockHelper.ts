import type { ItemCategory, ItemLocation } from '../types';

export interface LocalSuggestionResult {
  suggestedCategory: ItemCategory;
  suggestedLocation: ItemLocation | null;
  matchedCategoryKeywords: string[];
  matchedLocationKeywords: string[];
}

export interface PrivacyScanResult {
  hasPhone: boolean;
  hasEmail: boolean;
  hasWarning: boolean;
  warningMessage: string;
}

const CATEGORY_RULES: Array<{ category: ItemCategory; keywords: string[] }> = [
  {
    category: 'Stationery',
    keywords: [
      'pen',
      'pencil',
      'eraser',
      'geometry box',
      'sharpener',
      'ruler',
      'scale',
      'marker',
      'highlighter',
      'stationery',
      'compass',
      'stapler',
    ],
  },
  {
    category: 'Electronics',
    keywords: [
      'laptop',
      'phone',
      'smartphone',
      'mobile',
      'charger',
      'calculator',
      'earphones',
      'earbuds',
      'headphones',
      'airpods',
      'smartwatch',
      'tablet',
      'ipad',
      'pendrive',
      'pen drive',
      'usb',
      'mouse',
      'power bank',
      'powerbank',
      'adapter',
    ],
  },
  {
    category: 'ID Cards',
    keywords: [
      'identity card',
      'id card',
      'college id',
      'student id',
      'smart card',
      'lanyard',
      'library card',
      'bus pass',
    ],
  },
  {
    category: 'Books and Notes',
    keywords: [
      'textbook',
      'notebook',
      'novel',
      'book',
      'register',
      'diary',
      'notes',
      'manual',
      'lab file',
      'practical file',
      'record book',
      'assignment',
    ],
  },
  {
    category: 'Keys',
    keywords: ['keychain', 'keys', 'key', 'hostel key', 'room key', 'bike key'],
  },
  {
    category: 'Bags and Backpacks',
    keywords: ['backpack', 'bag', 'rucksack', 'tote', 'laptop bag', 'satchel', 'pouch'],
  },
  {
    category: 'Water Bottles',
    keywords: ['water bottle', 'bottle', 'flask', 'thermos', 'sipper', 'tiffin', 'lunchbox'],
  },
  {
    category: 'Clothing',
    keywords: ['lab coat', 'apron', 'jacket', 'hoodie', 'sweater', 'blazer', 'scarf', 'cap'],
  },
  {
    category: 'Accessories',
    keywords: [
      'spectacles',
      'glasses',
      'sunglasses',
      'watch',
      'wallet',
      'umbrella',
      'belt',
      'ring',
    ],
  },
  {
    category: 'Documents',
    keywords: [
      'admit card',
      'marksheet',
      'certificate',
      'hall ticket',
      'passport',
      'driving licence',
      'folder',
      'file',
    ],
  },
  {
    category: 'Sports Equipment',
    keywords: [
      'badminton',
      'racket',
      'racquet',
      'cricket',
      'bat',
      'football',
      'basketball',
      'shuttle',
      'jersey',
      'skipping rope',
    ],
  },
];

const LOCATION_RULES: Array<{ location: ItemLocation; keywords: string[] }> = [
  {
    location: 'Library',
    keywords: ['library', 'reading room', 'study table', 'reference section'],
  },
  {
    location: 'Computer Lab',
    keywords: ['computer lab', 'coding lab', 'workstation', 'pc lab'],
  },
  {
    location: 'Laboratory',
    keywords: ['laboratory', 'chemistry lab', 'physics lab', 'workshop', 'lab'],
  },
  {
    location: 'Seminar Hall',
    keywords: ['seminar hall', 'conference hall', 'seminar'],
  },
  {
    location: 'Auditorium',
    keywords: ['auditorium', 'audi', 'stage', 'convocation hall'],
  },
  {
    location: 'Classroom',
    keywords: ['classroom', 'lecture hall', 'class room', 'desk'],
  },
  {
    location: 'Academic Block',
    keywords: ['academic block', 'ab-', 'corridor', 'department'],
  },
  {
    location: 'Canteen',
    keywords: ['canteen', 'tuck shop', 'tea stall'],
  },
  {
    location: 'Cafeteria',
    keywords: ['cafeteria', 'food court', 'cafe', 'mess'],
  },
  {
    location: 'Main Gate',
    keywords: ['entrance', 'main gate', 'security gate', 'gate', 'reception'],
  },
  {
    location: 'Boys Hostel',
    keywords: ['boys hostel', 'bh-', 'mens hostel'],
  },
  {
    location: 'Girls Hostel',
    keywords: ['girls hostel', 'gh-', 'womens hostel'],
  },
  {
    location: 'Hostel',
    keywords: ['hostel', 'dormitory', 'dorm', 'common room', 'warden'],
  },
  {
    location: 'Sports Ground',
    keywords: ['sports ground', 'ground', 'stadium', 'cricket field', 'court', 'gym'],
  },
  {
    location: 'Parking Area',
    keywords: ['parking', 'bike stand', 'cycle stand'],
  },
  {
    location: 'Administrative Block',
    keywords: ['admin block', 'administrative block', 'registrar', 'accounts office'],
  },
  {
    location: 'Bus Stop',
    keywords: ['bus stop', 'college bus', 'shuttle', 'transport bay'],
  },
];

function findMatchingKeywords(lowerText: string, keywords: string[]): string[] {
  return keywords.filter((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(lowerText);
  });
}

/**
 * Local deterministic keyword matcher (no external API or real AI).
 */
export function analyzeDescriptionLocal(text: string): LocalSuggestionResult {
  const normalized = text.trim().toLowerCase();

  let suggestedCategory: ItemCategory = 'Other';
  let matchedCategoryKeywords: string[] = [];

  for (const rule of CATEGORY_RULES) {
    const matches = findMatchingKeywords(normalized, rule.keywords);
    if (matches.length > 0) {
      suggestedCategory = rule.category;
      matchedCategoryKeywords = matches;
      break;
    }
  }

  let suggestedLocation: ItemLocation | null = null;
  let matchedLocationKeywords: string[] = [];

  for (const rule of LOCATION_RULES) {
    const matches = findMatchingKeywords(normalized, rule.keywords);
    if (matches.length > 0) {
      suggestedLocation = rule.location;
      matchedLocationKeywords = matches;
      break;
    }
  }

  return {
    suggestedCategory,
    suggestedLocation,
    matchedCategoryKeywords,
    matchedLocationKeywords,
  };
}

/**
 * Local regex check for Indian phone numbers and email addresses.
 * Warns users before accidentally sharing personal contact details.
 */
export function detectSensitivePrivacyInfo(text: string): PrivacyScanResult {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const phoneRegex =
    /(?:\+91[\s-]?)?(?:0[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\b\d{10}\b|\b\d{3}[\s-]\d{3}[\s-]\d{4}\b/;

  const hasEmail = emailRegex.test(text);
  const hasPhone = phoneRegex.test(text);
  const hasWarning = hasEmail || hasPhone;

  return {
    hasPhone,
    hasEmail,
    hasWarning,
    warningMessage:
      'Privacy Reminder: Avoid sharing phone numbers or email addresses in this field. Any detected contact info will be replaced with [HIDDEN FOR PRIVACY] before saving.',
  };
}

/**
 * Automatically replaces any 10-digit phone number or email address with
 * "[HIDDEN FOR PRIVACY]" before saving item descriptions.
 */
export function maskSensitivePrivacyInfo(text: string): string {
  const emailGlobalRegex =
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phoneGlobalRegex =
    /(?:\+91[\s-]?|(?<!\d)0[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|(?<!\d)\d{10}(?!\d)|\b\d{3}[\s-]\d{3}[\s-]\d{4}\b/g;

  return text
    .replace(emailGlobalRegex, '[HIDDEN FOR PRIVACY]')
    .replace(phoneGlobalRegex, '[HIDDEN FOR PRIVACY]');
}
