import {
  SAMPLE_CLAIMS,
  SAMPLE_ITEMS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_PHOTOS,
  SAMPLE_SAMARITAN_LEDGER,
  SAMPLE_USERS,
} from '../data/sampleData';
import type {
  ApplicationSettings,
  AppNotification,
  BlockedUserRecord,
  HelpDeskMessage,
  ItemCategory,
  ItemClaim,
  ItemPhoto,
  ItemSighting,
  LostFoundItem,
  MatchDecisionRecord,
  SamaritanPointEvent,
  StorageResult,
  UserAccount,
} from '../types';

export const STORAGE_KEYS = {
  ITEMS: 'items',
  PHOTOS: 'photos',
  CLAIMS: 'claims',
  USERS: 'users',
  CURRENT_USER: 'currentUser',
  SETTINGS: 'applicationSettings',
  NOTIFICATIONS: 'notifications',
  ARCHIVED_ITEMS: 'archivedItems',
  MATCH_DECISIONS: 'matchDecisions',
  SAMARITAN_LEDGER: 'samaritanLedger',
  SIGHTINGS: 'sightings',
  MESSAGES: 'messages',
  BLOCKED_USERS: 'blocked_users',
} as const;

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSaveJson<T>(key: string, value: T): StorageResult<T> {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return { ok: true, data: value };
  } catch (err) {
    const isQuotaError =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22);

    if (isQuotaError) {
      return {
        ok: false,
        isQuotaError: true,
        error:
          'Browser storage is full. Please upload a smaller photo or archive/clear older items before saving.',
      };
    }

    return {
      ok: false,
      error: 'Unable to save data to browser localStorage. Please check browser privacy settings.',
    };
  }
}

function normalizeCategoryCompat(category: string): ItemCategory {
  if (category === 'Books') return 'Books and Notes';
  return category as ItemCategory;
}

function normalizeItemCompat(item: LostFoundItem): LostFoundItem {
  return {
    ...item,
    category: normalizeCategoryCompat(item.category as unknown as string),
  };
}

export function generateUniqueId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  const timePart = Date.now().toString(36);
  return `${prefix}_${timePart}_${randomPart}`;
}

export function getItems(): LostFoundItem[] {
  const parsed = safeParseJson<LostFoundItem[]>(
    localStorage.getItem(STORAGE_KEYS.ITEMS),
    []
  );
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normalizeItemCompat);
}

export function saveItems(items: LostFoundItem[]): StorageResult<LostFoundItem[]> {
  return safeSaveJson<LostFoundItem[]>(STORAGE_KEYS.ITEMS, items);
}

export function getArchivedItems(): LostFoundItem[] {
  const parsed = safeParseJson<LostFoundItem[]>(
    localStorage.getItem(STORAGE_KEYS.ARCHIVED_ITEMS),
    []
  );
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normalizeItemCompat);
}

export function saveArchivedItems(
  archived: LostFoundItem[]
): StorageResult<LostFoundItem[]> {
  return safeSaveJson<LostFoundItem[]>(STORAGE_KEYS.ARCHIVED_ITEMS, archived);
}

export function getPhotos(): ItemPhoto[] {
  const parsed = safeParseJson<ItemPhoto[]>(
    localStorage.getItem(STORAGE_KEYS.PHOTOS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function savePhotos(photos: ItemPhoto[]): StorageResult<ItemPhoto[]> {
  return safeSaveJson<ItemPhoto[]>(STORAGE_KEYS.PHOTOS, photos);
}

export function getClaims(): ItemClaim[] {
  const parsed = safeParseJson<ItemClaim[]>(
    localStorage.getItem(STORAGE_KEYS.CLAIMS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveClaims(claims: ItemClaim[]): StorageResult<ItemClaim[]> {
  return safeSaveJson<ItemClaim[]>(STORAGE_KEYS.CLAIMS, claims);
}

export function getNotifications(): AppNotification[] {
  const parsed = safeParseJson<AppNotification[]>(
    localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveNotifications(
  notifications: AppNotification[]
): StorageResult<AppNotification[]> {
  return safeSaveJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function getMatchDecisions(): MatchDecisionRecord[] {
  const parsed = safeParseJson<MatchDecisionRecord[]>(
    localStorage.getItem(STORAGE_KEYS.MATCH_DECISIONS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveMatchDecisions(
  decisions: MatchDecisionRecord[]
): StorageResult<MatchDecisionRecord[]> {
  return safeSaveJson<MatchDecisionRecord[]>(STORAGE_KEYS.MATCH_DECISIONS, decisions);
}

export function getSamaritanLedger(): SamaritanPointEvent[] {
  const parsed = safeParseJson<SamaritanPointEvent[]>(
    localStorage.getItem(STORAGE_KEYS.SAMARITAN_LEDGER),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveSamaritanLedger(
  events: SamaritanPointEvent[]
): StorageResult<SamaritanPointEvent[]> {
  return safeSaveJson<SamaritanPointEvent[]>(STORAGE_KEYS.SAMARITAN_LEDGER, events);
}

export function getSightings(): ItemSighting[] {
  const parsed = safeParseJson<ItemSighting[]>(
    localStorage.getItem(STORAGE_KEYS.SIGHTINGS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveSightings(
  sightings: ItemSighting[]
): StorageResult<ItemSighting[]> {
  return safeSaveJson<ItemSighting[]>(STORAGE_KEYS.SIGHTINGS, sightings);
}

export function getMessages(): HelpDeskMessage[] {
  const parsed = safeParseJson<HelpDeskMessage[]>(
    localStorage.getItem(STORAGE_KEYS.MESSAGES),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveMessages(
  messages: HelpDeskMessage[]
): StorageResult<HelpDeskMessage[]> {
  return safeSaveJson<HelpDeskMessage[]>(STORAGE_KEYS.MESSAGES, messages);
}

export function getBlockedUsers(): BlockedUserRecord[] {
  const parsed = safeParseJson<BlockedUserRecord[]>(
    localStorage.getItem(STORAGE_KEYS.BLOCKED_USERS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveBlockedUsers(
  blocked: BlockedUserRecord[]
): StorageResult<BlockedUserRecord[]> {
  return safeSaveJson<BlockedUserRecord[]>(STORAGE_KEYS.BLOCKED_USERS, blocked);
}

export const BLOCKED_ACCOUNT_WARNING =
  'Your account has been restricted by Campus Help-Desk due to policy violations. Please visit the Administrative Office in person.';

export function findBlockedRecord(
  user: Partial<Pick<UserAccount, 'id' | 'email' | 'identifier' | 'role'>> | null | undefined,
  blockedList: BlockedUserRecord[]
): BlockedUserRecord | undefined {
  if (!user || user.role === 'authority') return undefined;
  const userIdLower = (user.id || '').trim().toLowerCase();
  const emailLower = (user.email || '').trim().toLowerCase();
  const identifierLower = (user.identifier || '').trim().toLowerCase();

  return blockedList.find((entry) => {
    const entryUserId = (entry.user_id || entry.id || '').trim().toLowerCase();
    const entryEmail = (entry.email || '').trim().toLowerCase();
    const entryIdentifier = (entry.identifier || '').trim().toLowerCase();

    if (entryUserId && userIdLower && entryUserId === userIdLower) return true;
    if (entryEmail && emailLower && entryEmail === emailLower) return true;
    if (entryIdentifier && identifierLower && entryIdentifier === identifierLower) {
      return true;
    }
    return false;
  });
}

export function getUsers(): UserAccount[] {
  const parsed = safeParseJson<UserAccount[]>(
    localStorage.getItem(STORAGE_KEYS.USERS),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveUsers(users: UserAccount[]): StorageResult<UserAccount[]> {
  return safeSaveJson<UserAccount[]>(STORAGE_KEYS.USERS, users);
}

export function upsertUser(user: UserAccount): StorageResult<UserAccount[]> {
  const existing = getUsers();
  const idx = existing.findIndex((u) => u.id === user.id);
  const updated =
    idx >= 0
      ? existing.map((u, i) => (i === idx ? user : u))
      : [...existing, user];
  return saveUsers(updated);
}

export function getCurrentUser(): UserAccount | null {
  return safeParseJson<UserAccount | null>(
    localStorage.getItem(STORAGE_KEYS.CURRENT_USER),
    null
  );
}

export function setCurrentUser(user: UserAccount): StorageResult<UserAccount> {
  upsertUser(user);
  return safeSaveJson<UserAccount>(STORAGE_KEYS.CURRENT_USER, user);
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  } catch {
    // Ignore storage access errors during logout
  }
}

export function getApplicationSettings(): ApplicationSettings | null {
  return safeParseJson<ApplicationSettings | null>(
    localStorage.getItem(STORAGE_KEYS.SETTINGS),
    null
  );
}

export function saveApplicationSettings(
  partial: Partial<ApplicationSettings>
): StorageResult<ApplicationSettings> {
  const current = getApplicationSettings() || {
    initialized: true,
    demoVersion: '2.0.0',
    language: 'en',
    theme: 'light',
  };
  const next: ApplicationSettings = {
    ...current,
    ...partial,
  };
  return safeSaveJson<ApplicationSettings>(STORAGE_KEYS.SETTINGS, next);
}

/**
 * Syncs archivedItems localStorage mirror from items marked Archived.
 */
function syncArchivedMirror(allItems: LostFoundItem[]): void {
  const archivedList = allItems.filter((item) => item.status === 'Archived');
  saveArchivedItems(archivedList);
}

/**
 * Automatically marks items older than 30 days as Archived while preserving
 * them in both items and archivedItems collections.
 */
export function autoArchiveOldItems(referenceDateMs = Date.now()): {
  archivedCount: number;
  items: LostFoundItem[];
} {
  const currentItems = getItems();
  let archivedCount = 0;
  const nowIso = new Date(referenceDateMs).toISOString();

  const updated = currentItems.map((item) => {
    if (item.status === 'Archived') return item;
    const createdMs = new Date(item.created_at).getTime();
    if (!Number.isFinite(createdMs)) return item;
    if (referenceDateMs - createdMs > THIRTY_DAYS_MS) {
      archivedCount += 1;
      return {
        ...item,
        status: 'Archived' as const,
        archived_at: item.archived_at || nowIso,
      };
    }
    return item;
  });

  if (archivedCount > 0) {
    saveItems(updated);
    syncArchivedMirror(updated);
    saveApplicationSettings({ lastAutoArchiveAt: nowIso });
  } else if (localStorage.getItem(STORAGE_KEYS.ARCHIVED_ITEMS) === null) {
    syncArchivedMirror(updated);
  }

  return { archivedCount, items: updated };
}

/**
 * Initializes sample items, photos, users, claims, and notifications once.
 * Never overwrites existing user data on subsequent page refreshes or upgrades.
 */
export function initializeDemoDatabase(): void {
  const settings = getApplicationSettings();
  const existingItemsRaw = localStorage.getItem(STORAGE_KEYS.ITEMS);

  if (existingItemsRaw === null) {
    saveItems(SAMPLE_ITEMS);
  }
  if (localStorage.getItem(STORAGE_KEYS.PHOTOS) === null) {
    savePhotos(SAMPLE_PHOTOS);
  }
  if (localStorage.getItem(STORAGE_KEYS.CLAIMS) === null) {
    saveClaims(SAMPLE_CLAIMS);
  }
  if (localStorage.getItem(STORAGE_KEYS.USERS) === null) {
    saveUsers(SAMPLE_USERS);
  }
  if (localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) === null) {
    saveNotifications(SAMPLE_NOTIFICATIONS);
  }
  if (localStorage.getItem(STORAGE_KEYS.ARCHIVED_ITEMS) === null) {
    saveArchivedItems([]);
  }
  if (localStorage.getItem(STORAGE_KEYS.MATCH_DECISIONS) === null) {
    saveMatchDecisions([]);
  }
  if (localStorage.getItem(STORAGE_KEYS.SAMARITAN_LEDGER) === null) {
    saveSamaritanLedger(SAMPLE_SAMARITAN_LEDGER);
  }
  if (localStorage.getItem(STORAGE_KEYS.SIGHTINGS) === null) {
    saveSightings([]);
  }
  if (localStorage.getItem(STORAGE_KEYS.MESSAGES) === null) {
    saveMessages([]);
  }
  if (localStorage.getItem(STORAGE_KEYS.BLOCKED_USERS) === null) {
    saveBlockedUsers([]);
  }

  if (!settings?.initialized) {
    saveApplicationSettings({
      initialized: true,
      demoVersion: '2.0.0',
      language: settings?.language || 'en',
      theme: settings?.theme || 'light',
    });
  }
}

export function resetDemoData(): StorageResult {
  const prevSettings = getApplicationSettings();

  const resItems = saveItems(SAMPLE_ITEMS);
  if (!resItems.ok) {
    return { ok: false, error: resItems.error, isQuotaError: resItems.isQuotaError };
  }

  const resPhotos = savePhotos(SAMPLE_PHOTOS);
  if (!resPhotos.ok) {
    return { ok: false, error: resPhotos.error, isQuotaError: resPhotos.isQuotaError };
  }

  const resClaims = saveClaims(SAMPLE_CLAIMS);
  if (!resClaims.ok) {
    return { ok: false, error: resClaims.error, isQuotaError: resClaims.isQuotaError };
  }

  const resUsers = saveUsers(SAMPLE_USERS);
  if (!resUsers.ok) {
    return { ok: false, error: resUsers.error, isQuotaError: resUsers.isQuotaError };
  }

  const resNotifs = saveNotifications(SAMPLE_NOTIFICATIONS);
  if (!resNotifs.ok) {
    return { ok: false, error: resNotifs.error, isQuotaError: resNotifs.isQuotaError };
  }

  const resArchived = saveArchivedItems([]);
  if (!resArchived.ok) {
    return { ok: false, error: resArchived.error, isQuotaError: resArchived.isQuotaError };
  }

  saveMatchDecisions([]);
  saveSamaritanLedger(SAMPLE_SAMARITAN_LEDGER);
  saveSightings([]);
  saveMessages([]);
  saveBlockedUsers([]);

  const resSettings = safeSaveJson<ApplicationSettings>(STORAGE_KEYS.SETTINGS, {
    initialized: true,
    demoVersion: '2.0.0',
    language: prevSettings?.language || 'en',
    theme: prevSettings?.theme || 'light',
    lastResetAt: new Date().toISOString(),
  });
  if (!resSettings.ok) {
    return {
      ok: false,
      error: resSettings.error,
      isQuotaError: resSettings.isQuotaError,
    };
  }

  return { ok: true };
}
