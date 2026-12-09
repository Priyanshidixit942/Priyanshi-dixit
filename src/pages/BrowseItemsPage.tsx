import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowRight,
  Calendar,
  Download,
  LayoutGrid,
  List,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ItemImage } from '../components/ItemImage';
import { CATEGORIES, LOCATIONS } from '../data/sampleData';
import type {
  AppPage,
  ItemCategory,
  ItemClaim,
  ItemLocation,
  ItemPhoto,
  ItemStatus,
  ItemType,
  LanguageCode,
  LostFoundItem,
  UserAccount,
} from '../types';
import { exportItemsToCsv } from '../utils/csvExport';
import { t } from '../utils/i18n';

interface BrowseItemsPageProps {
  currentUser: UserAccount;
  items: LostFoundItem[];
  photos: ItemPhoto[];
  claims: ItemClaim[];
  language: LanguageCode;
  onViewDetails: (itemId: string) => void;
  onNavigate: (page: AppPage) => void;
  onArchiveItem: (itemId: string) => void;
  onRestoreItem: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export function BrowseItemsPage({
  currentUser,
  items,
  photos,
  claims,
  language,
  onViewDetails,
  onNavigate,
  onArchiveItem,
  onRestoreItem,
  onDeleteItem,
}: BrowseItemsPageProps) {
  const isAuthority = currentUser.role === 'authority';

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | ItemType>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ItemCategory>('All');
  const [locationFilter, setLocationFilter] = useState<'All' | ItemLocation>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ItemStatus>(
    isAuthority ? 'All' : 'Active'
  );
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(
    isAuthority ? 'table' : 'grid'
  );
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const photoMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of photos) {
      map.set(p.item_id, p.storage_path);
    }
    return map;
  }, [photos]);

  const pendingClaimCountByItem = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of claims) {
      if (c.status === 'Pending') {
        map.set(c.item_id, (map.get(c.item_id) || 0) + 1);
      }
    }
    return map;
  }, [claims]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (locationFilter !== 'All' && item.location !== locationFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (urgentOnly && !item.urgent) return false;

      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.category,
          item.location,
          item.type,
          item.college || '',
          item.city || '',
          item.district || '',
          item.state || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    items,
    searchQuery,
    typeFilter,
    categoryFilter,
    locationFilter,
    statusFilter,
    urgentOnly,
  ]);

  const defaultStatus = isAuthority ? 'All' : 'Active';
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'All' ||
    categoryFilter !== 'All' ||
    locationFilter !== 'All' ||
    statusFilter !== defaultStatus ||
    urgentOnly;

  const handleClearFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setCategoryFilter('All');
    setLocationFilter('All');
    setStatusFilter(defaultStatus);
    setUrgentOnly(false);
  };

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

  const activeCount = items.filter((i) => i.status === 'Active').length;
  const resolvedCount = items.filter((i) => i.status === 'Resolved').length;
  const archivedCount = items.filter((i) => i.status === 'Archived').length;

  const hotspotCounts = useMemo(() => {
    const relevant = items.filter((i) =>
      statusFilter === 'All' ? true : i.status === statusFilter
    );
    const counts = new Map<ItemLocation, number>();
    for (const item of relevant) {
      counts.set(item.location, (counts.get(item.location) || 0) + 1);
    }

    const featuredHotspots: ItemLocation[] = [
      'Library',
      'Academic Block',
      'Cafeteria',
      'Main Gate',
      'Hostel',
    ];
    const extraHotspots = LOCATIONS.filter(
      (loc) => !featuredHotspots.includes(loc) && (counts.get(loc) || 0) > 0
    );
    const orderedLocations = [...featuredHotspots, ...extraHotspots];

    return {
      total: relevant.length,
      pills: orderedLocations.map((loc) => ({
        location: loc,
        count: counts.get(loc) || 0,
      })),
    };
  }, [items, statusFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Role-Specific Header */}
      {isAuthority ? (
        <section className="authority-hero-gradient rounded-3xl p-6 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] bg-white/85 dark:bg-[#1E2F26] px-3 py-1 rounded-lg border border-[#1F5E38]/20">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Help-Desk Item Registry · {currentUser.college}</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              Campus Inventory &amp; Archive Log
            </h1>
            <p className="mt-1 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80">
              Search across items, colleges, cities, districts, and states.
              Archive or export sanitized records anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-3 py-2 border border-[#1F5E38]/15 text-center">
                <p className="font-mono-tabular text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
                  {activeCount}
                </p>
                <p className="text-[10px] text-[#6E677B] dark:text-[#B6AFC2]">
                  {t(language, 'active')}
                </p>
              </div>
              <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-3 py-2 border border-[#1F5E38]/15 text-center">
                <p className="font-mono-tabular text-base font-bold text-[#174A2B] dark:text-[#9BE3B6]">
                  {resolvedCount}
                </p>
                <p className="text-[10px] text-[#6E677B] dark:text-[#B6AFC2]">
                  {t(language, 'resolved')}
                </p>
              </div>
              <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-3 py-2 border border-[#1F5E38]/15 text-center">
                <p className="font-mono-tabular text-base font-bold text-[#6E677B] dark:text-[#D5C3FA]">
                  {archivedCount}
                </p>
                <p className="text-[10px] text-[#6E677B] dark:text-[#B6AFC2]">
                  {t(language, 'archived')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => exportItemsToCsv(filteredItems)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(language, 'exportItemsCsv')}</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="pastel-hero-gradient rounded-3xl p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
              {currentUser.college} · {currentUser.city}, {currentUser.state}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'browseItems')}
            </h1>
            <p className="mt-1 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80">
              Search by item title, description, category, college, city, district,
              state, or campus location.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navReport')}</span>
          </button>
        </section>
      )}

      {/* Interactive Campus Hotspot Bar */}
      <section
        aria-label="Campus hotspot locations"
        className={`rounded-3xl px-5 py-4 border pastel-soft-shadow space-y-2.5 ${
          isAuthority
            ? 'bg-[#F8FCF9] dark:bg-[#19241E] border-[#1F5E38]/15 dark:border-[#9BE3B6]/20'
            : 'bg-white/95 dark:bg-[#1E1B28] border-[#393444]/10 dark:border-[#F4EFE6]/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
            <MapPin
              className="w-3.5 h-3.5 text-[#7A3514] dark:text-[#FFD6C2]"
              aria-hidden="true"
            />
            <span>Campus Hotspots</span>
          </div>
          <span className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
            Click any location pill to filter ({statusFilter === 'All' ? 'All statuses' : statusFilter})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLocationFilter('All')}
            aria-pressed={locationFilter === 'All'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              locationFilter === 'All'
                ? 'bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] border-transparent'
                : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/15 dark:border-[#F4EFE6]/15 hover:bg-[#E9DDFB]/45'
            }`}
          >
            <span>All</span>
            <span className="font-mono-tabular px-1.5 py-0.5 rounded-full text-[10px] bg-black/10 dark:bg-white/15">
              {hotspotCounts.total}
            </span>
          </button>

          {hotspotCounts.pills.map(({ location, count }, idx) => {
            const isSelected = locationFilter === location;
            const pastelStyles = [
              'bg-[#E9DDFB]/75 dark:bg-[#2B2440] text-[#393444] dark:text-[#E9DDFB] border-[#393444]/15',
              'bg-[#DDF3E4]/80 dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/20',
              'bg-[#FFE3D5]/80 dark:bg-[#3B2620] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/20',
              'bg-[#F9E1EB]/80 dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB] border-[#8A2346]/20',
            ];
            const paletteClass = pastelStyles[idx % pastelStyles.length];

            return (
              <button
                key={location}
                type="button"
                onClick={() =>
                  setLocationFilter((prev) =>
                    prev === location ? 'All' : location
                  )
                }
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] border-transparent ring-2 ring-[#393444]/25 dark:ring-[#E9DDFB]/40'
                    : `${paletteClass} hover:opacity-90`
                }`}
              >
                <span>{location}</span>
                <span className="font-mono-tabular px-1.5 py-0.5 rounded-full text-[10px] bg-white/75 dark:bg-black/25 text-[#393444] dark:text-[#F4EFE6]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Filter Panel */}
      <section
        aria-label="Advanced search and filters"
        className={`rounded-3xl p-5 border pastel-soft-shadow space-y-4 ${
          isAuthority
            ? 'bg-[#F8FCF9] dark:bg-[#19241E] border-[#1F5E38]/15 dark:border-[#9BE3B6]/20'
            : 'bg-white/95 dark:bg-[#1E1B28] border-[#393444]/10 dark:border-[#F4EFE6]/10'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          {/* Advanced Search Bar */}
          <div className="md:col-span-4">
            <label
              htmlFor="browse-search"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Advanced Search
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#6E677B] dark:text-[#B6AFC2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="browse-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Title, college, city, district, state..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/70 dark:placeholder:text-[#B6AFC2]/70 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
              />
            </div>
          </div>

          {/* Type */}
          <div className="md:col-span-3">
            <span className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5">
              Type
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15">
              {(['All', 'Lost', 'Found'] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTypeFilter(tp)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    typeFilter === tp
                      ? isAuthority
                        ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#E7F9EE]'
                        : 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                      : 'text-[#6E677B] dark:text-[#B6AFC2]'
                  }`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="md:col-span-2">
            <label
              htmlFor="filter-category"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | ItemCategory)
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
            >
              <option value="All">All</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Campus Location */}
          <div className="md:col-span-2">
            <label
              htmlFor="filter-location"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Location
            </label>
            <select
              id="filter-location"
              value={locationFilter}
              onChange={(e) =>
                setLocationFilter(e.target.value as 'All' | ItemLocation)
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
            >
              <option value="All">All</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="md:col-span-1">
            <label
              htmlFor="filter-status"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ItemStatus)
              }
              className="w-full px-2 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Matched / Handover Scheduled">
                Matched / Handover Scheduled
              </option>
              <option value="Resolved">Resolved</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Footer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Showing{' '}
              <span className="font-mono-tabular font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {filteredItems.length}
              </span>{' '}
              of{' '}
              <span className="font-mono-tabular font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {items.length}
              </span>
            </p>

            <button
              type="button"
              onClick={() => setUrgentOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                urgentOnly
                  ? 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/30'
                  : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/15 dark:border-[#F4EFE6]/15'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(language, 'urgentBadge')} Only</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {isAuthority && (
              <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#E7F9EE]'
                      : 'text-[#6E677B] dark:text-[#B6AFC2]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#E7F9EE]'
                      : 'text-[#6E677B] dark:text-[#B6AFC2]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Grid</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB]/70 dark:bg-[#492836] text-[#393444] dark:text-[#FCE7EF] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(language, 'clearFilters')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-10 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9DDFB] dark:bg-[#352C50] flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-[#393444] dark:text-[#F4EFE6]" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            No matching items found
          </h2>
          <p className="mt-1.5 text-sm text-[#6E677B] dark:text-[#B6AFC2] max-w-md mx-auto">
            Try clearing your filters or switching status to include Archived or
            Resolved items.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
              >
                {t(language, 'clearFilters')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] cursor-pointer"
            >
              {t(language, 'navReport')}
            </button>
          </div>
        </section>
      ) : isAuthority && viewMode === 'table' ? (
        <>
          <section className="hidden md:block bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1F5E38]/15 bg-[#DDF3E4]/55 dark:bg-[#22342A] text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                    <th className="py-3.5 px-5">Item</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Category &amp; Location</th>
                    <th className="py-3.5 px-4">Reported</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Claims</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#393444]/10 dark:divide-[#F4EFE6]/10 text-sm">
                  {filteredItems.map((item) => {
                    const photoUrl = photoMap.get(item.id);
                    const isFound = item.type === 'Found';
                    const isArchived = item.status === 'Archived';
                    const pendingForItem = pendingClaimCountByItem.get(item.id) || 0;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-white/75 dark:hover:bg-[#223028] transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[#393444]/10">
                              <ItemImage
                                src={photoUrl}
                                alt={item.title}
                                category={item.category}
                                title={item.title}
                                className="w-12 h-12 object-cover"
                              />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <div className="flex items-center gap-1.5">
                                <p className="font-display font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                                  {item.title}
                                </p>
                                {item.urgent && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] shrink-0">
                                    {t(language, 'urgentBadge')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] line-clamp-1">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              isFound
                                ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                                : 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]'
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#393444] dark:text-[#F4EFE6]">
                          <p className="font-medium">{item.category}</p>
                          <p className="text-[#6E677B] dark:text-[#B6AFC2]">
                            {item.location}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular whitespace-nowrap">
                          {formatDate(item.created_at)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                          {item.status}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono-tabular text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                          {pendingForItem} Pending
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {isArchived ? (
                              <button
                                type="button"
                                onClick={() => onRestoreItem(item.id)}
                                title={t(language, 'restoreItem')}
                                className="p-1.5 rounded-lg bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                              >
                                <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onArchiveItem(item.id)}
                                title={t(language, 'archiveItem')}
                                className="p-1.5 rounded-lg bg-[#E9DDFB]/75 dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                              >
                                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({ id: item.id, title: item.title })
                              }
                              title={t(language, 'deleteItem')}
                              className="p-1.5 rounded-lg bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onViewDetails(item.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] cursor-pointer"
                            >
                              <span>{t(language, 'viewDetails')}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Mobile Authority Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl border border-[#1F5E38]/15 p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                    <ItemImage
                      src={photoMap.get(item.id)}
                      alt={item.title}
                      category={item.category}
                      title={item.title}
                      className="w-16 h-16 object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]">
                        {item.type}
                      </span>
                      <span className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                        {item.status}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                      {item.category} · {item.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <div className="flex items-center gap-1.5">
                    {item.status === 'Archived' ? (
                      <button
                        type="button"
                        onClick={() => onRestoreItem(item.id)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50]"
                      >
                        {t(language, 'restoreItem')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onArchiveItem(item.id)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50]"
                      >
                        {t(language, 'archiveItem')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({ id: item.id, title: item.title })
                      }
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]"
                    >
                      {t(language, 'deleteItem')}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewDetails(item.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]"
                  >
                    {t(language, 'viewDetails')}
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      ) : (
        <section
          aria-label="Lost and found items grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredItems.map((item) => {
            const photoUrl = photoMap.get(item.id);
            const isFound = item.type === 'Found';
            const isResolved = item.status === 'Resolved';
            const isArchived = item.status === 'Archived';
            const pendingForItem = pendingClaimCountByItem.get(item.id) || 0;

            return (
              <article
                key={item.id}
                className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow pastel-card-hover overflow-hidden flex flex-col"
              >
                <div className="relative">
                  <ItemImage
                    src={photoUrl}
                    alt={`${item.title} (${item.type} item in ${item.location})`}
                    category={item.category}
                    title={item.title}
                    className="w-full h-48 object-cover"
                  />
                  {item.urgent && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#FFE3D5]/95 dark:bg-[#5E3223]/95 text-[#7A3514] dark:text-[#FFD6C2] border border-[#8B421A]/25">
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                      <span>{t(language, 'urgentBadge')}</span>
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          isFound
                            ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/20'
                            : 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/20'
                        }`}
                      >
                        {item.type}
                      </span>

                      <span
                        className={`text-xs font-semibold ${
                          isResolved
                            ? 'text-[#1F5E38] dark:text-[#9BE3B6]'
                            : item.status === 'Matched / Handover Scheduled'
                            ? 'text-[#5B3E96] dark:text-[#D5C3FA]'
                            : isArchived
                            ? 'text-[#8A2346] dark:text-[#F8B6CB]'
                            : 'text-[#6E677B] dark:text-[#B6AFC2]'
                        }`}
                      >
                        {item.status}
                        {isAuthority && pendingForItem > 0
                          ? ` · ${pendingForItem} Pending`
                          : ''}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6] leading-snug">
                      {item.title}
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                      <span className="inline-flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{item.category}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{item.location}</span>
                      </span>
                    </div>

                    {item.college && (
                      <p className="mt-1 text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
                        {item.college}
                      </p>
                    )}

                    <p className="mt-2.5 text-sm text-[#393444]/85 dark:text-[#F4EFE6]/85 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatDate(item.created_at)}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewDetails(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isAuthority
                          ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                          : 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                      }`}
                    >
                      <span>{t(language, 'viewDetails')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        variant="reject"
        title="Permanently Delete Item?"
        description={`Are you sure you want to permanently delete "${pendingDelete?.title}" along with its photo and associated claims? Consider Archiving instead to preserve records.`}
        confirmLabel="Delete Permanently"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteItem(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
