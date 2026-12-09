import { useMemo, useState } from 'react';
import { Award, CheckCircle2, HeartHandshake, Sparkles, Trophy } from 'lucide-react';
import type {
  LanguageCode,
  SamaritanPointEvent,
  UserAccount,
} from '../types';
import { t } from '../utils/i18n';
import {
  buildLeaderboard,
  getNextMilestoneTarget,
  getSamaritanMilestone,
  SAMARITAN_POINTS,
} from '../utils/samaritanPoints';

interface LeaderboardPageProps {
  currentUser: UserAccount;
  samaritanLedger: SamaritanPointEvent[];
  users: UserAccount[];
  language: LanguageCode;
}

export function LeaderboardPage({
  currentUser,
  samaritanLedger,
  users,
  language,
}: LeaderboardPageProps) {
  const [scope, setScope] = useState<'college' | 'network'>('college');

  const collegeEntries = useMemo(
    () => buildLeaderboard(samaritanLedger, users, currentUser.college),
    [samaritanLedger, users, currentUser.college]
  );

  const networkEntries = useMemo(
    () => buildLeaderboard(samaritanLedger, users),
    [samaritanLedger, users]
  );

  const displayedEntries = scope === 'college' ? collegeEntries : networkEntries;

  const myEvents = useMemo(
    () =>
      samaritanLedger
        .filter((ev) => ev.user_id === currentUser.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [samaritanLedger, currentUser.id]
  );

  const myPoints = myEvents.reduce((acc, ev) => acc + ev.points, 0);
  const myMilestone = getSamaritanMilestone(myPoints);
  const nextMilestone = getNextMilestoneTarget(myPoints);
  const myCollegeRank =
    collegeEntries.find((e) => e.userId === currentUser.id)?.rank || null;

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const reasonLabel = (reason: SamaritanPointEvent['reason']) => {
    if (reason === 'found_reported') return 'Reported Found Item';
    if (reason === 'match_verified') return 'Confirmed Smart Match';
    return 'Item Successfully Returned';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Hero Banner */}
      <section className="pastel-hero-gradient rounded-3xl p-6 sm:p-7 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Student Appreciation &amp; Campus Recovery Rewards</span>
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'goodSamaritanPoints')} &amp; Leaderboard
          </h1>
          <p className="mt-1 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            Celebrating students who return misplaced belongings across campus.
            Public leaderboards protect student privacy by hiding emails and roll
            numbers.
          </p>
        </div>

        {currentUser.role === 'student' && (
          <div className="bg-white/90 dark:bg-[#1E1B28]/90 rounded-2xl p-4 border border-[#393444]/15 dark:border-[#F4EFE6]/15 shrink-0 min-w-[240px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                Your Samaritan Score
              </span>
              <span className="text-xs font-semibold text-[#6B4FA8] dark:text-[#D5C3FA]">
                {myMilestone}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3">
              <p className="font-mono-tabular text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {myPoints} <span className="text-sm font-medium">pts</span>
              </p>
              {myCollegeRank && (
                <span className="font-mono-tabular text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                  Campus Rank #{myCollegeRank}
                </span>
              )}
            </div>
            {nextMilestone && (
              <p className="mt-1 text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
                {nextMilestone.remaining} pts to reach {nextMilestone.nextTitle}
              </p>
            )}
          </div>
        )}
      </section>

      {/* How Points Are Earned */}
      <section
        aria-label="Points earning criteria"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="rounded-3xl p-5 bg-[#DDF3E4]/75 dark:bg-[#1A3327] border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
              Report a Found Item
            </span>
            <Sparkles className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            +{SAMARITAN_POINTS.found_reported} pts
          </p>
          <p className="mt-1 text-xs text-[#393444]/80 dark:text-[#F4EFE6]/80">
            Awarded automatically when a student logs a Found campus item.
          </p>
        </div>

        <div className="rounded-3xl p-5 bg-[#E9DDFB]/75 dark:bg-[#2B2440] border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#393444] dark:text-[#E9DDFB]">
              Verified Smart Match
            </span>
            <Award className="w-4 h-4 text-[#6B4FA8] dark:text-[#D5C3FA]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            +{SAMARITAN_POINTS.match_verified} pts
          </p>
          <p className="mt-1 text-xs text-[#393444]/80 dark:text-[#F4EFE6]/80">
            Awarded when Help-Desk confirms your Found report matches a Lost item.
          </p>
        </div>

        <div className="rounded-3xl p-5 bg-[#FFE3D5]/75 dark:bg-[#38231D] border border-[#8B421A]/15 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7A3514] dark:text-[#FFD6C2]">
              Successful Physical Return
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#7A3514] dark:text-[#FFD6C2]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            +{SAMARITAN_POINTS.item_returned} pts
          </p>
          <p className="mt-1 text-xs text-[#393444]/80 dark:text-[#F4EFE6]/80">
            Awarded when the Help-Desk confirms the item has been safely returned.
          </p>
        </div>
      </section>

      {/* Leaderboard Table + Personal Points Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 pb-3.5">
            <div className="flex items-center gap-2">
              <Trophy
                className="w-5 h-5 text-[#854D0E] dark:text-[#FCD34D]"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                Campus Recovery Standings
              </h2>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15">
              <button
                type="button"
                onClick={() => setScope('college')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  scope === 'college'
                    ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                    : 'text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                My College
              </button>
              <button
                type="button"
                onClick={() => setScope('network')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  scope === 'network'
                    ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                    : 'text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                All Campuses
              </button>
            </div>
          </div>

          {displayedEntries.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] text-center text-sm text-[#6E677B] dark:text-[#B6AFC2]">
              No Good Samaritan points recorded yet for {currentUser.college}.
              Report a Found item to be the first contributor on the board!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Recognition</th>
                    <th className="py-3 px-3 text-right">Found</th>
                    <th className="py-3 px-3 text-right">Returned</th>
                    <th className="py-3 px-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#393444]/10 dark:divide-[#F4EFE6]/10 text-sm">
                  {displayedEntries.map((entry) => {
                    const isMe = entry.userId === currentUser.id;
                    return (
                      <tr
                        key={entry.userId}
                        className={
                          isMe
                            ? 'bg-[#E9DDFB]/40 dark:bg-[#2B2440]/60'
                            : 'hover:bg-[#FFF9EF] dark:hover:bg-[#252132]'
                        }
                      >
                        <td className="py-3 px-3 font-mono-tabular font-bold text-[#393444] dark:text-[#F4EFE6]">
                          #{entry.rank}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[#393444] dark:text-[#F4EFE6]">
                            {entry.name}
                            {isMe && (
                              <span className="ml-1.5 text-xs font-normal text-[#6B4FA8] dark:text-[#D5C3FA]">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate max-w-[220px]">
                            {entry.college}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                          {entry.milestone}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#393444] dark:text-[#F4EFE6]">
                          {entry.itemsFound}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#393444] dark:text-[#F4EFE6]">
                          {entry.confirmedReturns}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#393444] dark:text-[#F4EFE6]">
                          {entry.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Recognition Activity */}
        <section className="lg:col-span-4 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
          <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
            {currentUser.role === 'student'
              ? 'Your Point History'
              : 'Recent Campus Point Awards'}
          </h2>

          {(currentUser.role === 'student' ? myEvents : samaritanLedger).length ===
          0 ? (
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              No points awarded yet. Found-item reports and confirmed returns earn
              Good Samaritan Points automatically.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {(currentUser.role === 'student'
                ? myEvents
                : samaritanLedger.slice(0, 10)
              ).map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] truncate">
                      {reasonLabel(ev.reason)}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                      {formatDate(ev.created_at)}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#174A2B] dark:text-[#9BE3B6] shrink-0">
                    +{ev.points} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
