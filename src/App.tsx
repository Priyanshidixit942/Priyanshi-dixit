import { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import {
  BlockStudentModal,
  type BlockStudentTarget,
} from './components/BlockStudentModal';
import { BottomNav } from './components/BottomNav';
import { LocalAiHelperWidget } from './components/LocalAiHelperWidget';
import { SidebarNav } from './components/SidebarNav';
import { ToastBanner } from './components/ToastBanner';
import { TopBar } from './components/TopBar';
import { AuthorityDashboardPage } from './pages/AuthorityDashboardPage';
import { BrowseItemsPage } from './pages/BrowseItemsPage';
import { CollegeMapPage } from './pages/CollegeMapPage';
import { HelpDeskMessagesPage } from './pages/HelpDeskMessagesPage';
import { ItemDetailsPage } from './pages/ItemDetailsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LoginPage } from './pages/LoginPage';
import { MyClaimsPage } from './pages/MyClaimsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { ReportItemPage } from './pages/ReportItemPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import type {
  AppNotification,
  AppPage,
  BlockedUserRecord,
  HelpDeskMessage,
  ItemCategory,
  ItemClaim,
  ItemLocation,
  ItemPhoto,
  ItemSighting,
  ItemType,
  JourneyEvent,
  LanguageCode,
  LostFoundItem,
  MatchDecisionRecord,
  MessageTopicCategory,
  MessageUrgencySlot,
  SamaritanPointEvent,
  SightingType,
  ThemeMode,
  ToastMessage,
  UserAccount,
} from './types';
import { maskSensitivePrivacyInfo } from './utils/aiMockHelper';
import { appendSamaritanEvent, buildLeaderboard } from './utils/samaritanPoints';
import { findSmartMatchesForItem } from './utils/smartMatchEngine';
import {
  autoArchiveOldItems,
  BLOCKED_ACCOUNT_WARNING,
  findBlockedRecord,
  generateUniqueId,
  getApplicationSettings,
  getBlockedUsers,
  getClaims,
  getCurrentUser,
  getItems,
  getMatchDecisions,
  getMessages,
  getNotifications,
  getPhotos,
  getSamaritanLedger,
  getSightings,
  getUsers,
  initializeDemoDatabase,
  logoutUser,
  resetDemoData,
  saveApplicationSettings,
  saveArchivedItems,
  saveBlockedUsers,
  saveClaims,
  saveItems,
  saveMatchDecisions,
  saveMessages,
  saveNotifications,
  savePhotos,
  saveSamaritanLedger,
  saveSightings,
  setCurrentUser,
} from './utils/storage';

function appendJourneyEvent(
  item: LostFoundItem,
  event: Omit<JourneyEvent, 'id'>
): LostFoundItem {
  const existing = item.journey_history || [];
  const nextEvent: JourneyEvent = {
    ...event,
    id: generateUniqueId('jrn'),
  };
  const filtered = existing.filter((e) => e.stage !== event.stage);
  return {
    ...item,
    journey_history: [...filtered, nextEvent],
  };
}

function generateUniquePickupCode(
  existingClaims: ItemClaim[],
  college?: string
): string {
  const used = new Set(
    existingClaims.map((c) => c.pickup_code).filter(Boolean)
  );
  const letters = (college || 'GLA')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');

  let code = '';
  let attempts = 0;
  do {
    const digits = Math.floor(100000 + Math.random() * 900000);
    code = `#${letters}-${digits}`;
    attempts += 1;
  } while (used.has(code) && attempts < 25);

  return code;
}

export default function App() {
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(null);
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [presetReportType, setPresetReportType] = useState<ItemType | undefined>(
    undefined
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [photos, setPhotos] = useState<ItemPhoto[]>([]);
  const [claims, setClaims] = useState<ItemClaim[]>([]);
  const [sightings, setSightings] = useState<ItemSighting[]>([]);
  const [messages, setMessages] = useState<HelpDeskMessage[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserRecord[]>([]);
  const [blockStudentTarget, setBlockStudentTarget] =
    useState<BlockStudentTarget | null>(null);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [matchDecisions, setMatchDecisions] = useState<MatchDecisionRecord[]>([]);
  const [samaritanLedger, setSamaritanLedger] = useState<SamaritanPointEvent[]>(
    []
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [language, setLanguage] = useState<LanguageCode>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');

  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [appliedSuggestions, setAppliedSuggestions] = useState<{
    category?: ItemCategory;
    location?: ItemLocation | null;
    nonce: number;
  } | null>(null);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, message: string) => {
      const id = generateUniqueId('toast');
      setToasts((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const syncStateFromStorage = useCallback(() => {
    const archiveRun = autoArchiveOldItems();
    const loadedItems = archiveRun.items;
    const loadedPhotos = getPhotos();
    const loadedClaims = getClaims();
    const loadedSightings = getSightings();
    const loadedMessages = getMessages();
    const loadedBlocked = getBlockedUsers();
    const loadedUsers = getUsers();
    const loadedUser = getCurrentUser();
    const loadedNotifications = getNotifications();
    const loadedDecisions = getMatchDecisions();
    const loadedLedger = getSamaritanLedger();
    const settings = getApplicationSettings();

    setItems(loadedItems);
    setPhotos(loadedPhotos);
    setClaims(loadedClaims);
    setSightings(loadedSightings);
    setMessages(loadedMessages);
    setBlockedUsers(loadedBlocked);
    setUsers(loadedUsers);
    setCurrentUserState(loadedUser);
    setNotifications(loadedNotifications);
    setMatchDecisions(loadedDecisions);
    setSamaritanLedger(loadedLedger);

    if (settings?.language) setLanguage(settings.language);
    if (settings?.theme) setTheme(settings.theme);

    if (loadedItems.length > 0 && !selectedItemId) {
      setSelectedItemId(loadedItems[0].id);
    }
    if (loadedUser) {
      setActivePage('dashboard');
    }
  }, [selectedItemId]);

  useEffect(() => {
    initializeDemoDatabase();
    syncStateFromStorage();

    const handleStorageChange = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === 'items' ||
        e.key === 'photos' ||
        e.key === 'claims' ||
        e.key === 'sightings' ||
        e.key === 'messages' ||
        e.key === 'blocked_users' ||
        e.key === 'users' ||
        e.key === 'notifications' ||
        e.key === 'matchDecisions' ||
        e.key === 'samaritanLedger' ||
        e.key === 'applicationSettings'
      ) {
        setItems(getItems());
        setPhotos(getPhotos());
        setClaims(getClaims());
        setSightings(getSightings());
        setMessages(getMessages());
        setBlockedUsers(getBlockedUsers());
        setUsers(getUsers());
        setNotifications(getNotifications());
        setMatchDecisions(getMatchDecisions());
        setSamaritanLedger(getSamaritanLedger());
        const settings = getApplicationSettings();
        if (settings?.language) setLanguage(settings.language);
        if (settings?.theme) setTheme(settings.theme);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushNotification = useCallback(
    (entry: Omit<AppNotification, 'id' | 'read' | 'created_at'>) => {
      const next: AppNotification = {
        ...entry,
        id: generateUniqueId('notif'),
        read: false,
        created_at: new Date().toISOString(),
      };
      setNotifications((prev) => {
        const updated = [next, ...prev].slice(0, 50);
        saveNotifications(updated);
        return updated;
      });
    },
    []
  );

  const handleToggleLanguage = () => {
    const next: LanguageCode = language === 'en' ? 'hi' : 'en';
    setLanguage(next);
    saveApplicationSettings({ language: next });
  };

  const handleSetLanguage = (next: LanguageCode) => {
    setLanguage(next);
    saveApplicationSettings({ language: next });
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    saveApplicationSettings({ theme: next });
  };

  const handleSetTheme = (next: ThemeMode) => {
    setTheme(next);
    saveApplicationSettings({ theme: next });
  };

  const isCurrentUserBlocked = useMemo(
    () => Boolean(findBlockedRecord(currentUser, blockedUsers)),
    [currentUser, blockedUsers]
  );

  const handleLoginSuccess = (user: UserAccount) => {
    const latestBlocked = getBlockedUsers();
    if (findBlockedRecord(user, latestBlocked)) {
      addToast('error', 'Account Restricted', BLOCKED_ACCOUNT_WARNING);
      return;
    }

    const res = setCurrentUser(user);
    if (!res.ok) {
      addToast('error', 'Storage Full', res.error || 'Could not save session.');
      return;
    }

    const archiveRun = autoArchiveOldItems();
    setItems(archiveRun.items);
    setPhotos(getPhotos());
    setClaims(getClaims());
    setSightings(getSightings());
    setMessages(getMessages());
    setBlockedUsers(latestBlocked);
    setUsers(getUsers());
    setNotifications(getNotifications());
    setMatchDecisions(getMatchDecisions());
    setSamaritanLedger(getSamaritanLedger());
    setCurrentUserState(user);
    setActivePage('dashboard');

    addToast(
      'success',
      `Welcome, ${user.name}!`,
      user.role === 'authority'
        ? `Signed in to Authority Dashboard (${user.college}).`
        : `Signed in to Student Portal (${user.college}).`
    );
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUserState(null);
    setActivePage('dashboard');
    setDescriptionDraft('');
    addToast('info', 'Logged Out', 'Your demo session has ended cleanly.');
  };

  const handleResetDemo = () => {
    const res = resetDemoData();
    if (!res.ok) {
      addToast('error', 'Reset Failed', res.error || 'Unable to reset storage.');
      return;
    }

    const freshItems = getItems();
    setItems(freshItems);
    setPhotos(getPhotos());
    setClaims(getClaims());
    setSightings(getSightings());
    setMessages(getMessages());
    setBlockedUsers(getBlockedUsers());
    setUsers(getUsers());
    setNotifications(getNotifications());
    setMatchDecisions(getMatchDecisions());
    setSamaritanLedger(getSamaritanLedger());
    setSelectedItemId(freshItems[0]?.id || null);

    addToast(
      'success',
      'Demo Data Restored',
      'All sample items, photos, claims, sightings, messages, and leaderboard data have been restored.'
    );
  };

  const handleNavigate = (page: AppPage, reportType?: ItemType) => {
    if (page === 'report') {
      setPresetReportType(reportType);
    }
    if (page === 'details' && !selectedItemId && items.length > 0) {
      setSelectedItemId(items[0].id);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDetails = (itemId: string) => {
    setSelectedItemId(itemId);
    setActivePage('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitNewItem = (
    itemData: Omit<LostFoundItem, 'id' | 'created_at' | 'status'>,
    photoDataUrl?: string
  ): { ok: boolean; error?: string } => {
    const nowIso = new Date().toISOString();
    const newItem: LostFoundItem = {
      ...itemData,
      id: generateUniqueId('item'),
      status: 'Active',
      created_at: nowIso,
      journey_history: [
        {
          id: generateUniqueId('jrn'),
          stage: 'reported',
          label: 'Item Reported',
          description: `${itemData.type} report submitted at ${itemData.location}.`,
          timestamp: nowIso,
          status: 'completed',
        },
        {
          id: generateUniqueId('jrn'),
          stage: 'listed',
          label: 'Item Listed',
          description: 'Published on campus recovery registry.',
          timestamp: nowIso,
          status: 'completed',
        },
      ],
    };

    const nextItems = [newItem, ...items];
    const itemsRes = saveItems(nextItems);
    if (!itemsRes.ok) {
      addToast(
        'error',
        itemsRes.isQuotaError ? 'Storage Limit Reached' : 'Save Error',
        itemsRes.error || 'Could not save the item report.'
      );
      return { ok: false, error: itemsRes.error };
    }

    if (photoDataUrl) {
      const nextPhotos: ItemPhoto[] = [
        { item_id: newItem.id, storage_path: photoDataUrl },
        ...photos,
      ];
      const photoRes = savePhotos(nextPhotos);
      if (!photoRes.ok) {
        saveItems(items);
        addToast(
          'warning',
          'Photo Exceeded Browser Storage',
          photoRes.error ||
            'Please upload a smaller image or submit without a photo.'
        );
        return { ok: false, error: photoRes.error };
      }
      setPhotos(nextPhotos);
    }

    // Run Smart Match Engine against opposite-type items
    const smartMatches = findSmartMatchesForItem(
      newItem,
      nextItems,
      matchDecisions
    );
    const strongMatch = smartMatches.find((m) => m.isStrongMatch);

    let enrichedNewItem = newItem;
    if (strongMatch) {
      enrichedNewItem = appendJourneyEvent(newItem, {
        stage: 'match_found',
        label: 'Potential Match Found',
        description: `Smart Match Engine detected ${strongMatch.score}% similarity with "${strongMatch.matchedItem.title}".`,
        timestamp: nowIso,
        status: 'completed',
      });
      const withMatchItems = nextItems.map((it) =>
        it.id === enrichedNewItem.id ? enrichedNewItem : it
      );
      saveItems(withMatchItems);
      setItems(withMatchItems);
    } else {
      setItems(nextItems);
    }

    // Award Good Samaritan Points when a student reports a Found item
    if (newItem.type === 'Found' && currentUser?.role === 'student') {
      const { ledger: updatedLedger, added } = appendSamaritanEvent(
        samaritanLedger,
        {
          userId: currentUser.id,
          college: newItem.college || currentUser.college,
          itemId: newItem.id,
          reason: 'found_reported',
        }
      );
      if (added) {
        saveSamaritanLedger(updatedLedger);
        setSamaritanLedger(updatedLedger);
      }
    }

    setSelectedItemId(newItem.id);
    setActivePage('details');

    const reporterLabel = currentUser?.name || 'A campus member';
    const matchNote = strongMatch
      ? ` Strong Smart Match (${strongMatch.score}%) with "${strongMatch.matchedItem.title}".`
      : smartMatches.length > 0
      ? ` Possible match (${smartMatches[0].score}%) with "${smartMatches[0].matchedItem.title}".`
      : '';

    pushNotification({
      recipient_role: 'authority',
      type: strongMatch ? 'match_detected' : 'item_reported',
      title: strongMatch
        ? `Strong Smart Match Detected (${strongMatch.score}%)`
        : newItem.urgent
        ? `Urgent ${newItem.type} Item Reported`
        : `New ${newItem.type} Item Reported`,
      message: `${reporterLabel} reported "${newItem.title}" (${newItem.category}) at ${newItem.location}.${matchNote}`,
      item_id: newItem.id,
    });

    if (smartMatches.length > 0 && smartMatches[0].score >= 45) {
      const matchedItem = smartMatches[0].matchedItem;
      if (matchedItem.reporter_id !== newItem.reporter_id) {
        pushNotification({
          recipient_role: 'student',
          recipient_id: matchedItem.reporter_id,
          type: 'match_detected',
          title: `Possible Match (${smartMatches[0].score}%) for "${matchedItem.title}"`,
          message: `A ${newItem.type.toLowerCase()} item ("${newItem.title}") was just reported at ${newItem.location}.`,
          item_id: newItem.id,
        });
      }
    }

    addToast(
      'success',
      'Item Reported Successfully',
      newItem.type === 'Found' && currentUser?.role === 'student'
        ? `"${newItem.title}" listed (+10 Good Samaritan Points earned!).`
        : `"${newItem.title}" is now listed with live Journey & Smart Match tracking.`
    );

    return { ok: true };
  };

  const handleSubmitClaim = (
    itemId: string,
    privateProof: string
  ): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    if (isCurrentUserBlocked) {
      addToast('error', 'Account Restricted', BLOCKED_ACCOUNT_WARNING);
      return { ok: false, error: BLOCKED_ACCOUNT_WARNING };
    }

    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem) return { ok: false, error: 'This item could not be found.' };
    if (targetItem.type !== 'Found') {
      return {
        ok: false,
        error:
          'Claims with Private Proof apply only to Found items. Use "I Spotted / Found This Item" on Lost items.',
      };
    }
    if (
      targetItem.status === 'Resolved' ||
      targetItem.status === 'Archived' ||
      targetItem.status === 'Matched / Handover Scheduled'
    ) {
      return {
        ok: false,
        error: `This item is ${targetItem.status} and cannot receive new claims.`,
      };
    }

    const duplicate = claims.find(
      (c) =>
        c.item_id === itemId &&
        c.claimant_id === currentUser.id &&
        (c.status === 'Pending' || c.status === 'Approved')
    );

    if (duplicate) {
      return {
        ok: false,
        error: 'You already have an active claim for this item.',
      };
    }

    const nowIso = new Date().toISOString();
    const newClaim: ItemClaim = {
      id: generateUniqueId('claim'),
      item_id: itemId,
      claimant_id: currentUser.id,
      private_proof: privateProof,
      status: 'Pending',
      created_at: nowIso,
    };

    const nextClaims = [newClaim, ...claims];
    const claimsRes = saveClaims(nextClaims);
    if (!claimsRes.ok) {
      addToast(
        'error',
        'Could Not Submit Claim',
        claimsRes.error || 'Unable to save claim.'
      );
      return { ok: false, error: claimsRes.error };
    }

    const nextItems = items.map((it) =>
      it.id === itemId
        ? appendJourneyEvent(it, {
            stage: 'claim_submitted',
            label: 'Claim Submitted',
            description: 'Ownership verification claim submitted to Help-Desk.',
            timestamp: nowIso,
            status: 'completed',
          })
        : it
    );
    saveItems(nextItems);

    setClaims(nextClaims);
    setItems(nextItems);
    pushNotification({
      recipient_role: 'authority',
      type: 'claim_submitted',
      title: 'New Claim Submitted',
      message: `${currentUser.name} submitted Private Proof for "${targetItem.title}".`,
      item_id: targetItem.id,
      claim_id: newClaim.id,
    });

    addToast(
      'success',
      'Claim Submitted',
      'Your Private Proof has been sent to the campus Help-Desk.'
    );
    return { ok: true };
  };

  const handleSubmitSighting = (
    lostItemId: string,
    sightingType: SightingType,
    locationSpotted: string,
    note: string
  ): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    if (isCurrentUserBlocked) {
      addToast('error', 'Account Restricted', BLOCKED_ACCOUNT_WARNING);
      return { ok: false, error: BLOCKED_ACCOUNT_WARNING };
    }

    const targetItem = items.find((i) => i.id === lostItemId);
    if (!targetItem) return { ok: false, error: 'This item could not be found.' };
    if (targetItem.type !== 'Lost') {
      return {
        ok: false,
        error: 'Sighting reports apply only to Lost items.',
      };
    }
    if (targetItem.status !== 'Active') {
      return {
        ok: false,
        error: `This item is ${targetItem.status} and cannot receive new sightings.`,
      };
    }

    const duplicate = sightings.find(
      (s) =>
        s.lost_item_id === lostItemId &&
        s.spotter_id === currentUser.id &&
        (s.status === 'Pending' || s.status === 'Verified')
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'You already submitted a sighting report for this Lost item.',
      };
    }

    const nowIso = new Date().toISOString();
    const safeLocation = maskSensitivePrivacyInfo(locationSpotted.trim());
    const safeNote = maskSensitivePrivacyInfo(note.trim());

    const newSighting: ItemSighting = {
      id: generateUniqueId('sight'),
      lost_item_id: lostItemId,
      spotter_id: currentUser.id,
      sighting_type: sightingType,
      location_spotted: safeLocation,
      note: safeNote,
      status: 'Pending',
      pickup_instructions: '',
      dropoff_instructions: '',
      created_at: nowIso,
    };

    const nextSightings = [newSighting, ...sightings];
    const saveRes = saveSightings(nextSightings);
    if (!saveRes.ok) {
      addToast(
        'error',
        'Could Not Save Sighting',
        saveRes.error || 'Unable to save sighting report.'
      );
      return { ok: false, error: saveRes.error };
    }

    setSightings(nextSightings);

    pushNotification({
      recipient_role: 'authority',
      type: 'sighting_reported',
      title: 'New Lost Item Sighting Reported',
      message: `${currentUser.name} reported "${sightingType}" for Lost item "${targetItem.title}" at ${safeLocation}.`,
      item_id: targetItem.id,
    });

    addToast(
      'success',
      'Sighting Report Submitted',
      'Your sighting has been sent to Campus Help-Desk without sharing personal contact info.'
    );
    return { ok: true };
  };

  const handleVerifySightingMatch = (
    sightingId: string,
    dropoffInstructions: string,
    pickupInstructions: string
  ): { ok: boolean; error?: string } => {
    const targetSighting = sightings.find((s) => s.id === sightingId);
    if (!targetSighting) {
      return { ok: false, error: 'Sighting record not found.' };
    }
    const lostItem = items.find((i) => i.id === targetSighting.lost_item_id);
    if (!lostItem) {
      return { ok: false, error: 'Paired Lost item not found.' };
    }

    const nowIso = new Date().toISOString();
    const safeDropoff = maskSensitivePrivacyInfo(dropoffInstructions.trim());
    const safePickup = maskSensitivePrivacyInfo(pickupInstructions.trim());

    const nextSightings = sightings.map((s) =>
      s.id === sightingId
        ? {
            ...s,
            status: 'Verified' as const,
            dropoff_instructions: safeDropoff,
            pickup_instructions: safePickup,
            verified_at: nowIso,
          }
        : s
    );

    const nextItems = items.map((item) => {
      if (item.id !== lostItem.id) return item;
      let updated: LostFoundItem = {
        ...item,
        status: 'Matched / Handover Scheduled',
      };
      updated = appendJourneyEvent(updated, {
        stage: 'match_found',
        label: 'Potential Match Found',
        description: `Student sighting verified by Campus Help-Desk (${targetSighting.sighting_type}).`,
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'authority_verification',
        label: 'Authority Verification',
        description:
          'Help-Desk verified the sighting and issued dual drop-off & pickup instructions.',
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'claim_decision',
        label: 'Handover Scheduled',
        description:
          'Handover schedule delivered privately to both finder and owner.',
        timestamp: nowIso,
        status: 'completed',
      });
      return updated;
    });

    const sightSave = saveSightings(nextSightings);
    const itemSave = saveItems(nextItems);
    if (!sightSave.ok || !itemSave.ok) {
      return {
        ok: false,
        error: sightSave.error || itemSave.error || 'Could not update sighting.',
      };
    }

    setSightings(nextSightings);
    setItems(nextItems);

    const spotter = users.find((u) => u.id === targetSighting.spotter_id);
    if (!spotter || spotter.role === 'student') {
      const { ledger: updatedLedger, added } = appendSamaritanEvent(
        samaritanLedger,
        {
          userId: targetSighting.spotter_id,
          college:
            lostItem.college ||
            spotter?.college ||
            currentUser?.college ||
            'Campus',
          itemId: lostItem.id,
          reason: 'match_verified',
        }
      );
      if (added) {
        saveSamaritanLedger(updatedLedger);
        setSamaritanLedger(updatedLedger);
      }
    }

    // Dual Notification: 1) Drop-off instructions for Spotter/Finder
    pushNotification({
      recipient_role: 'student',
      recipient_id: targetSighting.spotter_id,
      type: 'match_verified_handover',
      title: `Drop-off Scheduled for "${lostItem.title}"`,
      message: safeDropoff,
      item_id: lostItem.id,
    });

    // Dual Notification: 2) Pickup instructions for Lost Item Owner
    pushNotification({
      recipient_role: 'student',
      recipient_id: lostItem.reporter_id,
      type: 'match_verified_handover',
      title: `Good News! "${lostItem.title}" Located — Pickup Scheduled`,
      message: safePickup,
      item_id: lostItem.id,
    });

    addToast(
      'success',
      'Match Verified & Both Notified',
      'Drop-off and pickup instructions were posted to both students in My Claims & Updates.'
    );
    return { ok: true };
  };

  const handleDismissSighting = (sightingId: string) => {
    const nextSightings = sightings.map((s) =>
      s.id === sightingId ? { ...s, status: 'Dismissed' as const } : s
    );
    saveSightings(nextSightings);
    setSightings(nextSightings);
    addToast('info', 'Sighting Dismissed', 'The sighting report was marked Dismissed.');
  };

  const handleResolveLostHandover = (itemId: string) => {
    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem) return;
    const nowIso = new Date().toISOString();

    const nextItems = items.map((item) => {
      if (item.id !== itemId) return item;
      let updated: LostFoundItem = {
        ...item,
        status: 'Resolved',
        handover_confirmed_at: nowIso,
        handover_confirmed_by: currentUser?.id,
      };
      updated = appendJourneyEvent(updated, {
        stage: 'returned',
        label: 'Item Successfully Returned',
        description: 'Scheduled Help-Desk handover completed.',
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'resolved',
        label: 'Resolved',
        description: 'Lost item case closed after successful return.',
        timestamp: nowIso,
        status: 'completed',
      });
      return updated;
    });

    saveItems(nextItems);
    setItems(nextItems);

    const verifiedSighting = sightings.find(
      (s) => s.lost_item_id === itemId && s.status === 'Verified'
    );
    if (verifiedSighting) {
      const spotter = users.find((u) => u.id === verifiedSighting.spotter_id);
      if (!spotter || spotter.role === 'student') {
        const { ledger: updatedLedger, added } = appendSamaritanEvent(
          samaritanLedger,
          {
            userId: verifiedSighting.spotter_id,
            college:
              targetItem.college ||
              spotter?.college ||
              currentUser?.college ||
              'Campus',
            itemId: targetItem.id,
            reason: 'item_returned',
          }
        );
        if (added) {
          saveSamaritanLedger(updatedLedger);
          setSamaritanLedger(updatedLedger);
        }
      }
      pushNotification({
        recipient_role: 'student',
        recipient_id: verifiedSighting.spotter_id,
        type: 'item_returned',
        title: 'Item Returned · +25 Good Samaritan Points!',
        message: `"${targetItem.title}" has been returned to its owner. Thank you!`,
        item_id: targetItem.id,
      });
    }

    pushNotification({
      recipient_role: 'student',
      recipient_id: targetItem.reporter_id,
      type: 'item_returned',
      title: 'Handover Completed & Case Resolved',
      message: `"${targetItem.title}" is now marked Resolved.`,
      item_id: targetItem.id,
    });

    addToast(
      'success',
      'Handover Completed',
      `"${targetItem.title}" marked Resolved.`
    );
  };

  const handleSendMessage = (payload: {
    topic: MessageTopicCategory;
    relatedItemId: string;
    relatedItemTitle: string;
    urgencySlot: MessageUrgencySlot;
    body: string;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    if (isCurrentUserBlocked) {
      addToast('error', 'Account Restricted', BLOCKED_ACCOUNT_WARNING);
      return { ok: false, error: BLOCKED_ACCOUNT_WARNING };
    }

    const nowIso = new Date().toISOString();
    const safeBody = maskSensitivePrivacyInfo(payload.body);
    const newMsg: HelpDeskMessage = {
      id: generateUniqueId('msg'),
      student_id: currentUser.id,
      topic: payload.topic,
      related_item_id: payload.relatedItemId,
      related_item_title: payload.relatedItemTitle,
      urgency_slot: payload.urgencySlot,
      body: safeBody,
      status: 'Open',
      replies: [],
      created_at: nowIso,
    };

    const nextMessages = [newMsg, ...messages];
    const saveRes = saveMessages(nextMessages);
    if (!saveRes.ok) {
      return { ok: false, error: saveRes.error || 'Unable to send message.' };
    }
    setMessages(nextMessages);

    pushNotification({
      recipient_role: 'authority',
      type: 'message_received',
      title: `New Help-Desk Message (${payload.topic})`,
      message: `${currentUser.name} (${payload.urgencySlot}): ${safeBody.slice(0, 90)}${safeBody.length > 90 ? '...' : ''}`,
    });

    addToast(
      'success',
      'Message Sent to Help-Desk',
      'You will see the Authority reply directly under this thread.'
    );
    return { ok: true };
  };

  const handleReplyMessage = (
    messageId: string,
    replyBody: string
  ): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    const target = messages.find((m) => m.id === messageId);
    if (!target) return { ok: false, error: 'Message thread not found.' };

    const nowIso = new Date().toISOString();
    const safeReply = maskSensitivePrivacyInfo(replyBody.trim());
    const nextMessages = messages.map((m) =>
      m.id === messageId
        ? {
            ...m,
            status: 'Replied' as const,
            replies: [
              ...m.replies,
              {
                id: generateUniqueId('rep'),
                author_id: currentUser.id,
                author_role: currentUser.role,
                body: safeReply,
                created_at: nowIso,
              },
            ],
          }
        : m
    );

    const saveRes = saveMessages(nextMessages);
    if (!saveRes.ok) {
      return { ok: false, error: saveRes.error || 'Could not save reply.' };
    }
    setMessages(nextMessages);

    pushNotification({
      recipient_role: 'student',
      recipient_id: target.student_id,
      type: 'message_replied',
      title: `Help-Desk Replied: ${target.topic}`,
      message: safeReply,
    });

    addToast('success', 'Reply Sent', 'The student has been notified.');
    return { ok: true };
  };

  const handleConfirmBlockStudent = (
    target: BlockStudentTarget,
    reason: string
  ) => {
    const nowIso = new Date().toISOString();
    const record: BlockedUserRecord = {
      id: generateUniqueId('blk'),
      user_id: target.userId,
      email: target.email || '',
      identifier: target.identifier || '',
      name: target.name,
      reason,
      blocked_by: currentUser?.id || 'authority',
      blocked_at: nowIso,
    };

    const nextBlocked = [
      record,
      ...blockedUsers.filter(
        (b) => b.user_id.toLowerCase() !== target.userId.toLowerCase()
      ),
    ];
    const saveRes = saveBlockedUsers(nextBlocked);
    if (!saveRes.ok) {
      addToast(
        'error',
        'Moderation Failed',
        saveRes.error || 'Could not save restriction.'
      );
      return;
    }

    setBlockedUsers(nextBlocked);
    setBlockStudentTarget(null);
    addToast(
      'warning',
      'Student Reported & Blocked',
      `${target.name} has been added to blocked_users and restricted from portal actions.`
    );
  };

  const handleApproveClaim = (claimId: string) => {
    const targetClaim = claims.find((c) => c.id === claimId);
    if (!targetClaim) return;
    const targetItem = items.find((i) => i.id === targetClaim.item_id);
    const nowIso = new Date().toISOString();
    const pickupCode =
      targetClaim.pickup_code ||
      generateUniquePickupCode(
        claims,
        targetItem?.college || currentUser?.college
      );

    const nextClaims = claims.map((c) =>
      c.id === claimId
        ? {
            ...c,
            status: 'Approved' as const,
            pickup_code: pickupCode,
            reviewed_at: nowIso,
          }
        : c
    );

    const nextItems = items.map((item) => {
      if (item.id !== targetClaim.item_id) return item;
      let updated = appendJourneyEvent(item, {
        stage: 'authority_verification',
        label: 'Authority Verification',
        description: 'Help-Desk verified Private Proof details.',
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'claim_decision',
        label: 'Claim Approved',
        description: `Approved for physical handover at Campus Help-Desk (Pass ${pickupCode}).`,
        timestamp: nowIso,
        status: 'completed',
      });
      return updated;
    });

    const claimSave = saveClaims(nextClaims);
    const itemSave = saveItems(nextItems);

    if (!claimSave.ok || !itemSave.ok) {
      addToast(
        'error',
        'Update Failed',
        claimSave.error || itemSave.error || 'Could not update claim status.'
      );
      return;
    }

    setClaims(nextClaims);
    setItems(nextItems);

    pushNotification({
      recipient_role: 'student',
      recipient_id: targetClaim.claimant_id,
      type: 'claim_approved',
      title: `Claim Approved! Pickup Pass ${pickupCode}`,
      message: `Your claim for "${targetItem?.title || 'Reported Item'}" was approved. Show pickup code ${pickupCode} and your College ID at the Campus Help-Desk.`,
      item_id: targetClaim.item_id,
      claim_id: claimId,
    });

    addToast(
      'success',
      'Claim Approved for Handover',
      `Pickup Pass ${pickupCode} issued. Confirm physical return once the student collects the item.`
    );
  };

  const handleRejectClaim = (claimId: string) => {
    const targetClaim = claims.find((c) => c.id === claimId);
    if (!targetClaim) return;
    const targetItem = items.find((i) => i.id === targetClaim.item_id);
    const nowIso = new Date().toISOString();

    const nextClaims = claims.map((c) =>
      c.id === claimId
        ? { ...c, status: 'Rejected' as const, reviewed_at: nowIso }
        : c
    );

    const nextItems = items.map((item) => {
      if (item.id !== targetClaim.item_id) return item;
      let updated = appendJourneyEvent(item, {
        stage: 'authority_verification',
        label: 'Authority Verification',
        description: 'Help-Desk reviewed the submitted Private Proof.',
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'claim_decision',
        label: 'Claim Rejected',
        description:
          'Claim could not be verified. Item remains Active for its rightful owner.',
        timestamp: nowIso,
        status: 'rejected',
      });
      // Rejected claims NEVER automatically resolve an item
      return { ...updated, status: 'Active' as const };
    });

    const claimSave = saveClaims(nextClaims);
    saveItems(nextItems);
    if (!claimSave.ok) {
      addToast(
        'error',
        'Update Failed',
        claimSave.error || 'Could not reject claim.'
      );
      return;
    }

    setClaims(nextClaims);
    setItems(nextItems);

    pushNotification({
      recipient_role: 'student',
      recipient_id: targetClaim.claimant_id,
      type: 'claim_rejected',
      title: 'Claim Update: Rejected',
      message: `Your claim for "${targetItem?.title || 'Reported Item'}" could not be verified by the Help-Desk.`,
      item_id: targetClaim.item_id,
      claim_id: claimId,
    });

    addToast(
      'info',
      'Claim Rejected',
      'The claim was rejected and the item remains Active.'
    );
  };

  const handleConfirmItemReturn = (itemId: string) => {
    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem) return;
    const approvedClaim = claims.find(
      (c) => c.item_id === itemId && c.status === 'Approved'
    );
    if (!approvedClaim) {
      addToast(
        'warning',
        'Approval Required First',
        'Only an approved claim can be marked as physically returned.'
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const nextItems = items.map((item) => {
      if (item.id !== itemId) return item;
      let updated: LostFoundItem = {
        ...item,
        status: 'Resolved',
        handover_confirmed_at: nowIso,
        handover_confirmed_by: currentUser?.id,
      };
      updated = appendJourneyEvent(updated, {
        stage: 'returned',
        label: 'Item Successfully Returned',
        description: 'Physical handover verified by Campus Help-Desk.',
        timestamp: nowIso,
        status: 'completed',
      });
      updated = appendJourneyEvent(updated, {
        stage: 'resolved',
        label: 'Resolved',
        description: 'Case marked Resolved in campus recovery records.',
        timestamp: nowIso,
        status: 'completed',
      });
      return updated;
    });

    const saveRes = saveItems(nextItems);
    if (!saveRes.ok) {
      addToast('error', 'Update Failed', saveRes.error || 'Could not save return.');
      return;
    }

    setItems(nextItems);

    // Award Good Samaritan points (+25) if Found item was reported by a student
    if (targetItem.type === 'Found') {
      const finder = users.find((u) => u.id === targetItem.reporter_id);
      if (!finder || finder.role === 'student') {
        const { ledger: updatedLedger, added } = appendSamaritanEvent(
          samaritanLedger,
          {
            userId: targetItem.reporter_id,
            college:
              targetItem.college ||
              finder?.college ||
              currentUser?.college ||
              'Campus',
            itemId: targetItem.id,
            reason: 'item_returned',
          }
        );
        if (added) {
          saveSamaritanLedger(updatedLedger);
          setSamaritanLedger(updatedLedger);
          pushNotification({
            recipient_role: 'student',
            recipient_id: targetItem.reporter_id,
            type: 'item_returned',
            title: 'Item Returned · +25 Good Samaritan Points!',
            message: `"${targetItem.title}" was confirmed returned to its owner. Thank you for helping your campus!`,
            item_id: targetItem.id,
          });
        }
      }
    }

    pushNotification({
      recipient_role: 'student',
      recipient_id: approvedClaim.claimant_id,
      type: 'item_returned',
      title: 'Item Return Confirmed',
      message: `"${targetItem.title}" is now marked Returned & Resolved.`,
      item_id: targetItem.id,
      claim_id: approvedClaim.id,
    });

    addToast(
      'success',
      'Return Confirmed & Resolved',
      `"${targetItem.title}" is now marked Item Successfully Returned & Resolved.`
    );
  };

  const handleConfirmMatch = (
    lostItemId: string,
    foundItemId: string,
    score: number
  ) => {
    const nowIso = new Date().toISOString();
    const record: MatchDecisionRecord = {
      id: generateUniqueId('match'),
      lost_item_id: lostItemId,
      found_item_id: foundItemId,
      score,
      status: 'confirmed',
      decided_by: currentUser?.id || 'authority',
      decided_at: nowIso,
    };

    const nextDecisions = [
      record,
      ...matchDecisions.filter(
        (d) => !(d.lost_item_id === lostItemId && d.found_item_id === foundItemId)
      ),
    ];
    saveMatchDecisions(nextDecisions);
    setMatchDecisions(nextDecisions);

    const nextItems = items.map((item) => {
      if (item.id !== lostItemId && item.id !== foundItemId) return item;
      return appendJourneyEvent(item, {
        stage: 'match_found',
        label: 'Potential Match Found',
        description: `Help-Desk confirmed match (${score}% similarity).`,
        timestamp: nowIso,
        status: 'completed',
      });
    });
    saveItems(nextItems);
    setItems(nextItems);

    const lostItem = items.find((i) => i.id === lostItemId);
    const foundItem = items.find((i) => i.id === foundItemId);

    if (foundItem) {
      const finder = users.find((u) => u.id === foundItem.reporter_id);
      if (!finder || finder.role === 'student') {
        const { ledger: updatedLedger, added } = appendSamaritanEvent(
          samaritanLedger,
          {
            userId: foundItem.reporter_id,
            college:
              foundItem.college ||
              finder?.college ||
              currentUser?.college ||
              'Campus',
            itemId: foundItem.id,
            reason: 'match_verified',
          }
        );
        if (added) {
          saveSamaritanLedger(updatedLedger);
          setSamaritanLedger(updatedLedger);
        }
      }
    }

    if (lostItem) {
      pushNotification({
        recipient_role: 'student',
        recipient_id: lostItem.reporter_id,
        type: 'match_confirmed',
        title: 'Help-Desk Confirmed a Match!',
        message: `Your lost report "${lostItem.title}" matches a found item (${foundItem?.title || 'Found Item'}). Inspect details to submit Private Proof.`,
        item_id: foundItem?.id || lostItem.id,
      });
    }

    addToast(
      'success',
      'Smart Match Confirmed',
      'Both items updated and the student has been notified.'
    );
  };

  const handleDismissMatch = (
    lostItemId: string,
    foundItemId: string,
    score: number
  ) => {
    const record: MatchDecisionRecord = {
      id: generateUniqueId('match'),
      lost_item_id: lostItemId,
      found_item_id: foundItemId,
      score,
      status: 'dismissed',
      decided_by: currentUser?.id || 'authority',
      decided_at: new Date().toISOString(),
    };
    const nextDecisions = [
      record,
      ...matchDecisions.filter(
        (d) => !(d.lost_item_id === lostItemId && d.found_item_id === foundItemId)
      ),
    ];
    saveMatchDecisions(nextDecisions);
    setMatchDecisions(nextDecisions);
    addToast('info', 'Match Dismissed', 'This suggestion has been hidden.');
  };

  const handleArchiveItem = (itemId: string) => {
    const nowIso = new Date().toISOString();
    const nextItems = items.map((item) =>
      item.id === itemId
        ? { ...item, status: 'Archived' as const, archived_at: nowIso }
        : item
    );
    const res = saveItems(nextItems);
    if (!res.ok) {
      addToast('error', 'Archive Failed', res.error || 'Unable to archive item.');
      return;
    }
    saveArchivedItems(nextItems.filter((i) => i.status === 'Archived'));
    setItems(nextItems);
    addToast('info', 'Item Archived', 'Item moved to Archived records.');
  };

  const handleRestoreItem = (itemId: string) => {
    const nextItems = items.map((item) => {
      if (item.id !== itemId) return item;
      const { archived_at: _removed, ...rest } = item;
      return { ...rest, status: 'Active' as const };
    });
    const res = saveItems(nextItems);
    if (!res.ok) {
      addToast('error', 'Restore Failed', res.error || 'Unable to restore item.');
      return;
    }
    saveArchivedItems(nextItems.filter((i) => i.status === 'Archived'));
    setItems(nextItems);
    addToast('success', 'Item Restored', 'Item is Active on Browse Items again.');
  };

  const handleDeleteItem = (itemId: string) => {
    const nextItems = items.filter((i) => i.id !== itemId);
    const nextPhotos = photos.filter((p) => p.item_id !== itemId);
    const nextClaims = claims.filter((c) => c.item_id !== itemId);

    saveItems(nextItems);
    saveArchivedItems(nextItems.filter((i) => i.status === 'Archived'));
    savePhotos(nextPhotos);
    saveClaims(nextClaims);

    setItems(nextItems);
    setPhotos(nextPhotos);
    setClaims(nextClaims);
    if (selectedItemId === itemId) {
      setSelectedItemId(nextItems[0]?.id || null);
      if (activePage === 'details') setActivePage('browse');
    }
    addToast('info', 'Item Deleted', 'The item record has been removed.');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      saveNotifications(updated);
      return updated;
    });
  };

  const handleMarkAllNotificationsRead = () => {
    if (!currentUser) return;
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.recipient_role === currentUser.role &&
        (!n.recipient_id || n.recipient_id === currentUser.id)
          ? { ...n, read: true }
          : n
      );
      saveNotifications(updated);
      return updated;
    });
  };

  const handleSelectNotification = (notif: AppNotification) => {
    if (
      notif.type === 'message_received' ||
      notif.type === 'message_replied'
    ) {
      handleNavigate('messages');
    } else if (
      notif.type === 'match_verified_handover' ||
      notif.type === 'sighting_reported' ||
      notif.claim_id
    ) {
      handleNavigate('claims');
    } else if (notif.item_id && items.some((i) => i.id === notif.item_id)) {
      handleViewDetails(notif.item_id);
    }
  };

  const handleApplyAiSuggestions = (
    category: ItemCategory,
    location: ItemLocation | null
  ) => {
    setAppliedSuggestions({
      category,
      location,
      nonce: Date.now(),
    });
    if (activePage !== 'report') {
      setActivePage('report');
    }
    addToast(
      'info',
      'Suggestions Applied',
      location
        ? `Filled Category (${category}) and Location (${location}).`
        : `Filled Category (${category}).`
    );
  };

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(
      (n) =>
        n.recipient_role === currentUser.role &&
        (!n.recipient_id || n.recipient_id === currentUser.id)
    );
  }, [notifications, currentUser]);

  const mySamaritanStats = useMemo(() => {
    if (!currentUser) return { points: 0, rank: null as number | null };
    const points = samaritanLedger
      .filter((ev) => ev.user_id === currentUser.id)
      .reduce((acc, ev) => acc + ev.points, 0);
    const board = buildLeaderboard(samaritanLedger, users, currentUser.college);
    const rank = board.find((e) => e.userId === currentUser.id)?.rank || null;
    return { points, rank };
  }, [currentUser, samaritanLedger, users]);

  const campusKarmaCount = useMemo(() => {
    if (!currentUser) return 0;
    return items.filter(
      (i) =>
        i.reporter_id === currentUser.id &&
        i.type === 'Found' &&
        i.status === 'Resolved'
    ).length;
  }, [currentUser, items]);

  const pendingClaimsCount = claims.filter((c) => c.status === 'Pending').length;
  const pendingSightingsCount = sightings.filter(
    (s) => s.status === 'Pending'
  ).length;
  const openMessagesCount = messages.filter((m) => m.status === 'Open').length;
  const urgentLostCount = items.filter(
    (i) => i.urgent && i.status === 'Active'
  ).length;
  const selectedItem = items.find((i) => i.id === selectedItemId) || null;
  const selectedItemPhoto = selectedItem
    ? photos.find((p) => p.item_id === selectedItem.id)
    : undefined;
  const selectedItemClaims = selectedItem
    ? claims.filter((c) => c.item_id === selectedItem.id)
    : [];
  const selectedItemSightings = selectedItem
    ? sightings.filter((s) => s.lost_item_id === selectedItem.id)
    : [];

  return (
    <div className="min-h-screen bg-[#FFF9EF] dark:bg-[#14121B] text-[#393444] dark:text-[#F4EFE6] flex flex-col transition-colors">
      {/* Privacy Shield Banner */}
      <div
        role="region"
        aria-label="Privacy protection notice"
        className="w-full bg-[#E9DDFB]/80 dark:bg-[#241E35] border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 px-4 py-2 text-center"
      >
        <p className="max-w-[1440px] mx-auto inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-medium text-[#393444] dark:text-[#E9DDFB]">
          <ShieldCheck
            className="w-3.5 h-3.5 text-[#1F5E38] dark:text-[#9BE3B6] shrink-0"
            aria-hidden="true"
          />
          <span>
            Privacy Protected: Phone numbers, emails &amp; roll numbers are
            hidden. All handovers happen via Campus Help-Desk.
          </span>
        </p>
      </div>

      <ToastBanner toasts={toasts} onDismiss={dismissToast} />

      {!currentUser ? (
        <LoginPage
          language={language}
          theme={theme}
          blockedUsers={blockedUsers}
          onToggleLanguage={handleToggleLanguage}
          onToggleTheme={handleToggleTheme}
          onLoginSuccess={handleLoginSuccess}
          onResetDemoData={handleResetDemo}
        />
      ) : (
        <>
          <TopBar
            currentUser={currentUser}
            campusKarmaCount={campusKarmaCount}
            language={language}
            theme={theme}
            notifications={userNotifications}
            onToggleLanguage={handleToggleLanguage}
            onToggleTheme={handleToggleTheme}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            onSelectNotification={handleSelectNotification}
            onNavigate={(page) => handleNavigate(page)}
            onLogout={handleLogout}
          />

          <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
            <SidebarNav
              currentUser={currentUser}
              activePage={activePage}
              language={language}
              pendingClaimsCount={pendingClaimsCount + pendingSightingsCount}
              openMessagesCount={openMessagesCount}
              urgentLostCount={urgentLostCount}
              onNavigate={(page) => handleNavigate(page)}
            />

            <main className="flex-1 min-w-0 pb-24 lg:pb-8">
              <div key={activePage} className="page-enter">
              {activePage === 'dashboard' &&
                (currentUser.role === 'authority' ? (
                  <AuthorityDashboardPage
                    currentUser={currentUser}
                    items={items}
                    photos={photos}
                    claims={claims}
                    sightings={sightings}
                    messages={messages}
                    users={users}
                    blockedUsers={blockedUsers}
                    notifications={userNotifications}
                    matchDecisions={matchDecisions}
                    language={language}
                    onNavigate={(page) => handleNavigate(page)}
                    onViewDetails={handleViewDetails}
                    onApproveClaim={handleApproveClaim}
                    onRejectClaim={handleRejectClaim}
                    onConfirmReturn={handleConfirmItemReturn}
                    onConfirmMatch={handleConfirmMatch}
                    onDismissMatch={handleDismissMatch}
                    onArchiveItem={handleArchiveItem}
                    onRequestBlockStudent={setBlockStudentTarget}
                    onMarkNotificationRead={handleMarkNotificationRead}
                    onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                  />
                ) : (
                  <StudentDashboardPage
                    currentUser={currentUser}
                    isCurrentUserBlocked={isCurrentUserBlocked}
                    items={items}
                    photos={photos}
                    claims={claims}
                    notifications={userNotifications}
                    samaritanPoints={mySamaritanStats.points}
                    myRank={mySamaritanStats.rank}
                    language={language}
                    onNavigate={handleNavigate}
                    onViewDetails={handleViewDetails}
                  />
                ))}

              {activePage === 'browse' && (
                <BrowseItemsPage
                  currentUser={currentUser}
                  items={items}
                  photos={photos}
                  claims={claims}
                  language={language}
                  onViewDetails={handleViewDetails}
                  onNavigate={(page) => handleNavigate(page)}
                  onArchiveItem={handleArchiveItem}
                  onRestoreItem={handleRestoreItem}
                  onDeleteItem={handleDeleteItem}
                />
              )}

              {activePage === 'collegemap' && (
                <CollegeMapPage
                  currentUser={currentUser}
                  items={items}
                  photos={photos}
                  users={users}
                  language={language}
                  onViewDetails={handleViewDetails}
                  onNavigate={handleNavigate}
                />
              )}

              {activePage === 'report' && (
                <ReportItemPage
                  currentUser={currentUser}
                  existingItems={items}
                  presetType={presetReportType}
                  language={language}
                  descriptionDraft={descriptionDraft}
                  onDescriptionDraftChange={setDescriptionDraft}
                  appliedSuggestions={appliedSuggestions}
                  onSubmitNewItem={handleSubmitNewItem}
                  onViewExistingItem={handleViewDetails}
                  onCancel={() => handleNavigate('browse')}
                />
              )}

              {activePage === 'details' && (
                <ItemDetailsPage
                  item={selectedItem}
                  allItems={items}
                  photos={photos}
                  photo={selectedItemPhoto}
                  currentUser={currentUser}
                  isCurrentUserBlocked={isCurrentUserBlocked}
                  existingClaimsForItem={selectedItemClaims}
                  existingSightingsForItem={selectedItemSightings}
                  matchDecisions={matchDecisions}
                  language={language}
                  onBackToBrowse={() => handleNavigate('browse')}
                  onNavigate={(page) => handleNavigate(page)}
                  onViewSuggestedItem={handleViewDetails}
                  onSubmitClaim={handleSubmitClaim}
                  onSubmitSighting={handleSubmitSighting}
                  onConfirmMatch={handleConfirmMatch}
                  onDismissMatch={handleDismissMatch}
                  onConfirmReturn={handleConfirmItemReturn}
                  onArchiveItem={handleArchiveItem}
                  onRestoreItem={handleRestoreItem}
                />
              )}

              {activePage === 'claims' && (
                <MyClaimsPage
                  currentUser={currentUser}
                  items={items}
                  photos={photos}
                  claims={claims}
                  sightings={sightings}
                  users={users}
                  blockedUsers={blockedUsers}
                  language={language}
                  onApproveClaim={handleApproveClaim}
                  onRejectClaim={handleRejectClaim}
                  onVerifySightingMatch={handleVerifySightingMatch}
                  onDismissSighting={handleDismissSighting}
                  onResolveLostHandover={handleResolveLostHandover}
                  onConfirmReturn={handleConfirmItemReturn}
                  onRequestBlockStudent={setBlockStudentTarget}
                  onViewItemDetails={handleViewDetails}
                  onNavigate={(page) => handleNavigate(page)}
                />
              )}

              {activePage === 'messages' && (
                <HelpDeskMessagesPage
                  currentUser={currentUser}
                  isCurrentUserBlocked={isCurrentUserBlocked}
                  items={items}
                  claims={claims}
                  sightings={sightings}
                  messages={messages}
                  users={users}
                  blockedUsers={blockedUsers}
                  onSendMessage={handleSendMessage}
                  onReplyMessage={handleReplyMessage}
                  onRequestBlockStudent={setBlockStudentTarget}
                  onViewItemDetails={handleViewDetails}
                />
              )}

              {activePage === 'leaderboard' && (
                <LeaderboardPage
                  currentUser={currentUser}
                  samaritanLedger={samaritanLedger}
                  users={users}
                  language={language}
                />
              )}

              {activePage === 'profile' && (
                <ProfileSettingsPage
                  currentUser={currentUser}
                  language={language}
                  theme={theme}
                  onSetLanguage={handleSetLanguage}
                  onSetTheme={handleSetTheme}
                  onResetDemoData={handleResetDemo}
                  onLogout={handleLogout}
                />
              )}
              </div>
            </main>
          </div>

          <BottomNav
            role={currentUser.role}
            activePage={activePage}
            language={language}
            pendingClaimsCount={pendingClaimsCount + pendingSightingsCount}
            openMessagesCount={openMessagesCount}
            onNavigate={(page) => handleNavigate(page)}
          />

          <BlockStudentModal
            target={blockStudentTarget}
            onConfirmBlock={handleConfirmBlockStudent}
            onCancel={() => setBlockStudentTarget(null)}
          />

          <LocalAiHelperWidget
            activePage={activePage}
            descriptionDraft={descriptionDraft}
            onDescriptionDraftChange={setDescriptionDraft}
            onApplySuggestions={handleApplyAiSuggestions}
          />
        </>
      )}

      {/* Footer with Demo Reset Button */}
      <footer
        className={`mt-auto border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 bg-[#FFF9EF]/90 dark:bg-[#191622]/90 px-4 sm:px-6 py-4 ${
          currentUser ? 'pb-20 lg:pb-4' : ''
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
          <p>
            <strong className="text-[#393444] dark:text-[#F4EFE6]">
              Yahin Kahin
            </strong>{' '}
            · &ldquo;Lost something? Let&apos;s find it together!&rdquo;
          </p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB]/80 dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/15 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
