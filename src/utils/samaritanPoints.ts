import type {
  SamaritanPointEvent,
  SamaritanReason,
  UserAccount,
} from '../types';
import { generateUniqueId } from './storage';

export const SAMARITAN_POINTS: Record<SamaritanReason, number> = {
  found_reported: 10,
  match_verified: 15,
  item_returned: 25,
};

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  college: string;
  points: number;
  itemsFound: number;
  verifiedMatches: number;
  confirmedReturns: number;
  milestone: string;
}

export function getSamaritanMilestone(points: number): string {
  if (points >= 100) return 'Campus Guardian';
  if (points >= 50) return 'Recovery Champion';
  if (points >= 20) return 'Kind Finder';
  return 'Campus Helper';
}

export function getNextMilestoneTarget(points: number): {
  nextTitle: string;
  remaining: number;
} | null {
  if (points < 20) return { nextTitle: 'Kind Finder', remaining: 20 - points };
  if (points < 50) return { nextTitle: 'Recovery Champion', remaining: 50 - points };
  if (points < 100) return { nextTitle: 'Campus Guardian', remaining: 100 - points };
  return null;
}

export function appendSamaritanEvent(
  ledger: SamaritanPointEvent[],
  params: {
    userId: string;
    college: string;
    itemId: string;
    reason: SamaritanReason;
  }
): { ledger: SamaritanPointEvent[]; added: SamaritanPointEvent | null } {
  const alreadyExists = ledger.some(
    (ev) =>
      ev.user_id === params.userId &&
      ev.item_id === params.itemId &&
      ev.reason === params.reason
  );

  if (alreadyExists) {
    return { ledger, added: null };
  }

  const event: SamaritanPointEvent = {
    id: generateUniqueId('sam'),
    user_id: params.userId,
    college: params.college,
    item_id: params.itemId,
    reason: params.reason,
    points: SAMARITAN_POINTS[params.reason],
    created_at: new Date().toISOString(),
  };

  return {
    ledger: [event, ...ledger],
    added: event,
  };
}

export function buildLeaderboard(
  ledger: SamaritanPointEvent[],
  users: UserAccount[],
  collegeFilter?: string
): LeaderboardEntry[] {
  const userMap = new Map(users.map((u) => [u.id, u]));
  const totals = new Map<
    string,
    {
      userId: string;
      name: string;
      college: string;
      points: number;
      itemsFound: number;
      verifiedMatches: number;
      confirmedReturns: number;
    }
  >();

  for (const ev of ledger) {
    const user = userMap.get(ev.user_id);
    if (user?.role === 'authority') continue;

    const entryCollege = user?.college || ev.college || 'Campus Member';
    if (
      collegeFilter &&
      entryCollege.trim().toLowerCase() !== collegeFilter.trim().toLowerCase()
    ) {
      continue;
    }

    const current = totals.get(ev.user_id) || {
      userId: ev.user_id,
      name: user?.name || 'Campus Student',
      college: entryCollege,
      points: 0,
      itemsFound: 0,
      verifiedMatches: 0,
      confirmedReturns: 0,
    };

    current.points += ev.points;
    if (ev.reason === 'found_reported') current.itemsFound += 1;
    if (ev.reason === 'match_verified') current.verifiedMatches += 1;
    if (ev.reason === 'item_returned') current.confirmedReturns += 1;

    totals.set(ev.user_id, current);
  }

  const sorted = Array.from(totals.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.confirmedReturns !== a.confirmedReturns) {
      return b.confirmedReturns - a.confirmedReturns;
    }
    return a.name.localeCompare(b.name);
  });

  return sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    milestone: getSamaritanMilestone(item.points),
  }));
}
