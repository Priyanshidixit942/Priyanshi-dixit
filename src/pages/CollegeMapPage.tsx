import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  Crosshair,
  Globe,
  GraduationCap,
  Loader2,
  MapPin,
  Navigation,
  PlusCircle,
  Radio,
  Search,
} from 'lucide-react';
import {
  buildAllCollegesMapEntries,
  type CollegeMapEntry,
} from '../data/collegeCoordinates';
import type {
  AppPage,
  GpsCoordinates,
  ItemPhoto,
  ItemType,
  LanguageCode,
  LostFoundItem,
  UserAccount,
} from '../types';
import {
  calculateDistanceKm,
  findNearestColleges,
  formatCoordsLabel,
  formatDistance,
  requestBrowserGpsLocation,
} from '../utils/gpsUtils';
import { t } from '../utils/i18n';
import { ItemImage } from '../components/ItemImage';

interface CollegeMapPageProps {
  currentUser: UserAccount;
  items: LostFoundItem[];
  photos: ItemPhoto[];
  users: UserAccount[];
  language: LanguageCode;
  onViewDetails: (itemId: string) => void;
  onNavigate: (page: AppPage, presetReportType?: ItemType) => void;
}

const INDIA_CENTER: [number, number] = [22.3511, 78.6677];

export function CollegeMapPage({
  currentUser,
  items,
  photos,
  users,
  language,
  onViewDetails,
  onNavigate,
}: CollegeMapPageProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const collegeLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsLayerRef = useRef<L.LayerGroup | null>(null);
  const itemLayerRef = useRef<L.LayerGroup | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [onlyActiveReports, setOnlyActiveReports] = useState(false);
  const [showGpsTaggedItems, setShowGpsTaggedItems] = useState(true);

  const [userGps, setUserGps] = useState<GpsCoordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const allColleges = useMemo(
    () => buildAllCollegesMapEntries(items, users, currentUser),
    [items, users, currentUser]
  );

  const myCollegeEntry = useMemo(
    () =>
      allColleges.find(
        (c) =>
          c.name.trim().toLowerCase() ===
          currentUser.college.trim().toLowerCase()
      ) || allColleges[0],
    [allColleges, currentUser.college]
  );

  const [selectedCollegeId, setSelectedCollegeId] = useState<string>(
    myCollegeEntry?.id || ''
  );

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    allColleges.forEach((c) => {
      if (c.state && c.state !== 'India') set.add(c.state);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'en-IN'));
  }, [allColleges]);

  const filteredColleges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allColleges.filter((col) => {
      if (stateFilter !== 'All' && col.state !== stateFilter) return false;
      if (onlyActiveReports && col.activeCount === 0) return false;
      if (!q) return true;
      return (
        col.name.toLowerCase().includes(q) ||
        col.city.toLowerCase().includes(q) ||
        col.state.toLowerCase().includes(q)
      );
    });
  }, [allColleges, searchQuery, stateFilter, onlyActiveReports]);

  const selectedCollege: CollegeMapEntry | null = useMemo(() => {
    return (
      allColleges.find((c) => c.id === selectedCollegeId) ||
      myCollegeEntry ||
      filteredColleges[0] ||
      null
    );
  }, [allColleges, selectedCollegeId, myCollegeEntry, filteredColleges]);

  const gpsTaggedItems = useMemo(
    () => items.filter((it) => it.status !== 'Archived' && Boolean(it.gps)),
    [items]
  );

  const nearestColleges = useMemo(() => {
    if (!userGps) return [];
    return findNearestColleges(userGps.lat, userGps.lng, allColleges, 6);
  }, [userGps, allColleges]);

  const photoMap = useMemo(
    () => new Map(photos.map((p) => [p.item_id, p.storage_path])),
    [photos]
  );

  const selectedCollegeItems = useMemo(() => {
    if (!selectedCollege) return [];
    const targetName = selectedCollege.name.trim().toLowerCase();
    return items
      .filter(
        (it) =>
          it.status !== 'Archived' &&
          (it.college || 'GLA University, Mathura').trim().toLowerCase() ===
            targetName
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5);
  }, [items, selectedCollege]);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: INDIA_CENTER,
      zoom: 5,
      minZoom: 4,
      maxZoom: 18,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    collegeLayerRef.current = L.layerGroup().addTo(map);
    itemLayerRef.current = L.layerGroup().addTo(map);
    gpsLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      map.remove();
      mapInstanceRef.current = null;
      collegeLayerRef.current = null;
      itemLayerRef.current = null;
      gpsLayerRef.current = null;
    };
  }, []);

  // Render college pins whenever filters/selection change
  useEffect(() => {
    const layer = collegeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    filteredColleges.forEach((col) => {
      const isMyCampus =
        col.name.trim().toLowerCase() ===
        currentUser.college.trim().toLowerCase();
      const isSelected = selectedCollege?.id === col.id;
      const hasReports = col.activeCount > 0;

      const bg = isSelected
        ? '#393444'
        : isMyCampus
        ? '#1F5E38'
        : hasReports
        ? '#7A3514'
        : '#6B4FA8';
      const ring = isSelected
        ? '0 0 0 4px rgba(233,221,251,0.9)'
        : '0 2px 8px rgba(0,0,0,0.28)';
      const size = isSelected ? 30 : hasReports || isMyCampus ? 26 : 18;

      const icon = L.divIcon({
        className: '',
        html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #FFF9EF;box-shadow:${ring};display:flex;align-items:center;justify-content:center;color:#FFF9EF;font-weight:700;font-size:${
          size >= 24 ? 10 : 8
        }px;cursor:pointer;">${
          col.activeCount > 0 ? col.activeCount : ''
        }</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([col.lat, col.lng], { icon }).addTo(layer);

      const safeTitle = col.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeLoc = `${col.city}, ${col.state}`
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      marker.bindPopup(
        `<div style="font-size:12px;line-height:1.45;min-width:170px;">
          <strong style="color:#393444;">${safeTitle}</strong><br/>
          <span style="color:#6E677B;">${safeLoc}</span><br/>
          <div style="margin-top:4px;font-weight:600;">
            Lost: ${col.lostCount} · Found: ${col.foundCount} · Active: ${col.activeCount}
          </div>
        </div>`
      );

      marker.on('click', () => {
        setSelectedCollegeId(col.id);
      });
    });
  }, [filteredColleges, selectedCollege?.id, currentUser.college]);

  // Render GPS-tagged Lost & Found items layer
  useEffect(() => {
    const layer = itemLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showGpsTaggedItems) return;

    gpsTaggedItems.forEach((item) => {
      if (!item.gps) return;
      const isFound = item.type === 'Found';
      const bg = isFound ? '#0F766E' : '#C2410C';

      const icon = L.divIcon({
        className: '',
        html: `<div style="width:20px;height:20px;border-radius:6px;background:${bg};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-size:10px;font-weight:700;">${
          isFound ? 'F' : 'L'
        }</div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const marker = L.marker([item.gps.lat, item.gps.lng], { icon }).addTo(
        layer
      );

      const popupEl = document.createElement('div');
      popupEl.style.fontSize = '12px';
      popupEl.style.lineHeight = '1.45';
      const titleEl = document.createElement('strong');
      titleEl.textContent = `${item.type}: ${item.title}`;
      const locEl = document.createElement('div');
      locEl.style.color = '#6E677B';
      locEl.textContent = `${item.location} · ${item.college || 'Campus'}`;
      const btnEl = document.createElement('button');
      btnEl.type = 'button';
      btnEl.textContent = t(language, 'viewDetails');
      btnEl.style.marginTop = '6px';
      btnEl.style.padding = '4px 10px';
      btnEl.style.borderRadius = '8px';
      btnEl.style.background = '#393444';
      btnEl.style.color = '#FFF9EF';
      btnEl.style.fontWeight = '600';
      btnEl.style.fontSize = '11px';
      btnEl.style.cursor = 'pointer';
      btnEl.onclick = () => onViewDetails(item.id);

      popupEl.appendChild(titleEl);
      popupEl.appendChild(locEl);
      popupEl.appendChild(btnEl);

      marker.bindPopup(popupEl);
    });
  }, [gpsTaggedItems, showGpsTaggedItems, language, onViewDetails]);

  // Render User Live GPS Beacon & Accuracy Ring
  useEffect(() => {
    const layer = gpsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!userGps) return;

    const beaconIcon = L.divIcon({
      className: '',
      html: `<div style="width:20px;height:20px;border-radius:9999px;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 0 0 6px rgba(37,99,235,0.28);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    L.marker([userGps.lat, userGps.lng], { icon: beaconIcon })
      .addTo(layer)
      .bindPopup(
        `<div style="font-size:12px;">
          <strong>Your Live GPS Location</strong><br/>
          <span>${formatCoordsLabel(userGps)}</span><br/>
          <span>Accuracy: ±${userGps.accuracyMeters || '—'} m</span>
        </div>`
      );

    if (userGps.accuracyMeters) {
      L.circle([userGps.lat, userGps.lng], {
        radius: Math.min(userGps.accuracyMeters, 1500),
        color: '#2563EB',
        fillColor: '#2563EB',
        fillOpacity: 0.12,
        weight: 1.5,
      }).addTo(layer);
    }
  }, [userGps]);

  const handleLocateOnce = async () => {
    setGpsError('');
    setIsLocating(true);
    const res = await requestBrowserGpsLocation();
    setIsLocating(false);

    if (!res.ok) {
      setGpsError(res.error);
      return;
    }

    setUserGps(res.coords);
    mapInstanceRef.current?.flyTo([res.coords.lat, res.coords.lng], 12, {
      duration: 0.9,
    });
  };

  const handleToggleLiveTracking = () => {
    setGpsError('');
    if (isLiveTracking) {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsLiveTracking(false);
      return;
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('Live GPS tracking is not supported by this browser.');
      return;
    }

    setIsLiveTracking(true);
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const nextCoords: GpsCoordinates = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          accuracyMeters: Math.round(position.coords.accuracy),
          capturedAt: new Date().toISOString(),
          source: 'gps',
        };
        setUserGps(nextCoords);
        setGpsError('');
      },
      (err) => {
        setIsLiveTracking(false);
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            'Location permission denied. Allow browser location access to enable live GPS tracking.'
          );
        } else {
          setGpsError('Unable to maintain live GPS signal right now.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
    watchIdRef.current = watchId;
  };

  const focusCollegeOnMap = (col: CollegeMapEntry, zoomLevel = 13) => {
    setSelectedCollegeId(col.id);
    mapInstanceRef.current?.flyTo([col.lat, col.lng], zoomLevel, {
      duration: 0.8,
    });
  };

  const handleResetIndiaView = () => {
    mapInstanceRef.current?.flyTo(INDIA_CENTER, 5, { duration: 0.8 });
  };

  const selectedDistanceKm =
    userGps && selectedCollege
      ? calculateDistanceKm(
          userGps.lat,
          userGps.lng,
          selectedCollege.lat,
          selectedCollege.lng
        )
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header + Real GPS Action Controls */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Real Browser GPS &amp; All-India Campus Network</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'navCollegeMap')}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#6E677B] dark:text-[#B6AFC2]">
              Explore {allColleges.length} colleges across India, locate your real
              GPS position, and inspect GPS-tagged Lost &amp; Found reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleLocateOnce}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isLocating ? 'Locating...' : 'Locate Me (GPS)'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLiveTracking}
              aria-pressed={isLiveTracking}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isLiveTracking
                  ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/30'
                  : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/15 dark:border-[#F4EFE6]/15'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${isLiveTracking ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isLiveTracking ? 'Live GPS: Active' : 'Start Live GPS Track'}
              </span>
            </button>

            {myCollegeEntry && (
              <button
                type="button"
                onClick={() => focusCollegeOnMap(myCollegeEntry, 13)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>My Campus</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetIndiaView}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FFF9EF] dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 dark:border-[#F4EFE6]/15 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All India</span>
            </button>
          </div>
        </div>

        {/* Live GPS Telemetry Bar */}
        {userGps && (
          <div className="p-3.5 rounded-2xl bg-[#DDF3E4]/65 dark:bg-[#1B3227] border border-[#1F5E38]/20 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-[#174A2B]/80 dark:text-[#9BE3B6]/80 font-medium">
                Live GPS Coordinates
              </span>
              <p className="mt-0.5 font-mono-tabular font-bold text-[#174A2B] dark:text-[#E7F9EE]">
                {formatCoordsLabel(userGps)}
              </p>
            </div>
            <div>
              <span className="text-[#174A2B]/80 dark:text-[#9BE3B6]/80 font-medium">
                Signal Accuracy
              </span>
              <p className="mt-0.5 font-mono-tabular font-bold text-[#174A2B] dark:text-[#E7F9EE]">
                {userGps.accuracyMeters
                  ? `±${userGps.accuracyMeters} meters`
                  : 'High accuracy'}
              </p>
            </div>
            <div>
              <span className="text-[#174A2B]/80 dark:text-[#9BE3B6]/80 font-medium">
                Nearest Campus
              </span>
              <p className="mt-0.5 font-bold text-[#174A2B] dark:text-[#E7F9EE] truncate">
                {nearestColleges[0]
                  ? `${nearestColleges[0].name} (${formatDistance(
                      nearestColleges[0].distanceKm
                    )})`
                  : '—'}
              </p>
            </div>
          </div>
        )}

        {gpsError && (
          <div
            role="alert"
            className="p-3 rounded-2xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex flex-wrap items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{gpsError}</span>
            </span>
            {myCollegeEntry && (
              <button
                type="button"
                onClick={() => {
                  setGpsError('');
                  focusCollegeOnMap(myCollegeEntry, 13);
                }}
                className="px-3 py-1 rounded-lg bg-white/90 dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] font-semibold cursor-pointer"
              >
                Center on {currentUser.city} Instead
              </button>
            )}
          </div>
        )}

        {/* Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#6E677B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search college, city, or state..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs sm:text-sm text-[#393444] dark:text-[#F4EFE6]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter colleges by State or Union Territory"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs sm:text-sm text-[#393444] dark:text-[#F4EFE6]"
            >
              <option value="All">All States &amp; UTs ({allColleges.length})</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyActiveReports((v) => !v)}
              aria-pressed={onlyActiveReports}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                onlyActiveReports
                  ? 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/30'
                  : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/15'
              }`}
            >
              {onlyActiveReports ? 'With Active Items Only' : 'All Colleges'}
            </button>

            <button
              type="button"
              onClick={() => setShowGpsTaggedItems((v) => !v)}
              aria-pressed={showGpsTaggedItems}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                showGpsTaggedItems
                  ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/20'
                  : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/15'
              }`}
            >
              GPS Items ({gpsTaggedItems.length})
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Leaflet Map of India + Selected College Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-8 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-4 sm:p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            <span>
              Showing <strong className="text-[#393444] dark:text-[#F4EFE6]">{filteredColleges.length}</strong> colleges
              {showGpsTaggedItems ? ` & ${gpsTaggedItems.length} GPS-pinned items` : ''}
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1F5E38]" />
                Your Campus
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7A3514]" />
                Active Reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6B4FA8]" />
                Network Campus
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Live GPS
              </span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#393444]/15 dark:border-[#F4EFE6]/15 bg-[#FFF9EF] dark:bg-[#14121B]">
            <div
              ref={mapContainerRef}
              aria-label="Interactive map of Indian colleges and live GPS locations"
              className="w-full h-[420px] sm:h-[500px]"
            />
          </div>
        </section>

        {/* College & GPS Inspector Drawer */}
        <aside className="lg:col-span-4 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
          {selectedCollege ? (
            <>
              <div className="space-y-1.5 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#174A2B] dark:text-[#9BE3B6] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Campus Inspector</span>
                  </span>
                  {selectedDistanceKm !== null && (
                    <span className="font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]">
                      {formatDistance(selectedDistanceKm)} away
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                  {selectedCollege.name}
                </h2>
                <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                  {selectedCollege.city}, {selectedCollege.state}
                </p>
                <p className="text-[11px] font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                  {formatCoordsLabel(selectedCollege)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 rounded-2xl bg-[#FFE3D5]/70 dark:bg-[#38231D]">
                  <p className="font-mono-tabular text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                    {selectedCollege.lostCount}
                  </p>
                  <p className="text-[11px] font-medium text-[#7A3514] dark:text-[#FFD6C2]">
                    Lost
                  </p>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#DDF3E4]/80 dark:bg-[#1B3227]">
                  <p className="font-mono-tabular text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                    {selectedCollege.foundCount}
                  </p>
                  <p className="text-[11px] font-medium text-[#174A2B] dark:text-[#9BE3B6]">
                    Found
                  </p>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#E9DDFB]/80 dark:bg-[#2B2440]">
                  <p className="font-mono-tabular text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                    {selectedCollege.activeCount}
                  </p>
                  <p className="text-[11px] font-medium text-[#393444] dark:text-[#E9DDFB]">
                    Active
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('report', 'Lost')}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Report Lost</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('report', 'Found')}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Report Found</span>
                </button>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                  Recent Reports at This Campus ({selectedCollegeItems.length})
                </h3>
                {selectedCollegeItems.length === 0 ? (
                  <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132]">
                    No active reports recorded at {selectedCollege.name} yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {selectedCollegeItems.map((it) => (
                      <div
                        key={it.id}
                        className="p-2.5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
                            <ItemImage
                              src={photoMap.get(it.id)}
                              alt={it.title}
                              category={it.category}
                              title={it.title}
                              className="w-10 h-10 object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                              {it.title}
                            </p>
                            <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
                              {it.type} · {it.location}
                              {it.gps ? ' · GPS' : ''}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewDetails(it.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] shrink-0 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Click any college pin on the map to inspect its statistics and reports.
            </p>
          )}
        </aside>
      </div>

      {/* Nearest Campuses from Live GPS */}
      {userGps && nearestColleges.length > 0 && (
        <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
          <div className="flex items-center gap-2">
            <Navigation
              className="w-4 h-4 text-[#2563EB] dark:text-[#93C5FD]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              Nearest Colleges to Your Live GPS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {nearestColleges.map((col, idx) => (
              <div
                key={col.id}
                className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#2563EB] dark:text-[#93C5FD]">
                      #{idx + 1} Nearest
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-[#393444] dark:text-[#F4EFE6]">
                      {formatDistance(col.distanceKm)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-bold text-[#393444] dark:text-[#F4EFE6] line-clamp-1">
                    {col.name}
                  </h3>
                  <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                    {col.city}, {col.state} · {col.activeCount} active items
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => focusCollegeOnMap(col, 13)}
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                >
                  <span>Focus on Map</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All Colleges Directory */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            All Mapped Colleges Directory ({filteredColleges.length})
          </h2>
          <span className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            Click any college to center the map and inspect reports
          </span>
        </div>

        {filteredColleges.length === 0 ? (
          <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] py-4">
            No colleges match your current search or state filter.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredColleges.slice(0, 60).map((col) => {
              const dist = userGps
                ? calculateDistanceKm(userGps.lat, userGps.lng, col.lat, col.lng)
                : null;
              const isSelected = selectedCollege?.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => focusCollegeOnMap(col, 13)}
                  className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E9DDFB]/65 dark:bg-[#352C50] border-[#393444]/30 dark:border-[#E9DDFB]/40'
                      : 'bg-[#FFF9EF] dark:bg-[#252132] border-[#393444]/10 dark:border-[#F4EFE6]/10 hover:bg-[#E9DDFB]/35 dark:hover:bg-[#2B2440]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xs sm:text-sm font-bold text-[#393444] dark:text-[#F4EFE6] line-clamp-1">
                      {col.name}
                    </h3>
                    {col.activeCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono-tabular bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] shrink-0">
                        {col.activeCount} active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
                    {col.city}, {col.state}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                    <span>
                      {col.lat.toFixed(2)}°N, {col.lng.toFixed(2)}°E
                    </span>
                    {dist !== null && (
                      <span className="font-semibold text-[#393444] dark:text-[#E9DDFB]">
                        {formatDistance(dist)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {filteredColleges.length > 60 && (
          <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            Showing first 60 matching campuses below; all {filteredColleges.length} pins
            are interactive on the map above. Use Search or State filter to narrow
            down.
          </p>
        )}
      </section>
    </div>
  );
}
