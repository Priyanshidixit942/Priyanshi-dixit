import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  Compass,
  Crosshair,
  Loader2,
  MapPin,
  Navigation,
} from 'lucide-react';
import { getCoordinatesForCollege } from '../data/collegeCoordinates';
import type { GpsCoordinates, LanguageCode, LostFoundItem } from '../types';
import {
  calculateDistanceKm,
  formatCoordsLabel,
  formatDistance,
  requestBrowserGpsLocation,
} from '../utils/gpsUtils';
import { t } from '../utils/i18n';

interface ItemGpsLocationCardProps {
  item: LostFoundItem;
  language: LanguageCode;
}

export function ItemGpsLocationCard({
  item,
  language,
}: ItemGpsLocationCardProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup | null>(null);

  const [userGps, setUserGps] = useState<GpsCoordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const itemCoords = useMemo(() => {
    if (item.gps) {
      return {
        lat: item.gps.lat,
        lng: item.gps.lng,
        accuracyMeters: item.gps.accuracyMeters,
        isExactGps: item.gps.source === 'gps',
      };
    }
    const campusGeo = getCoordinatesForCollege(
      item.college || 'GLA University, Mathura',
      item.city
    );
    return {
      lat: campusGeo.lat,
      lng: campusGeo.lng,
      accuracyMeters: undefined,
      isExactGps: false,
    };
  }, [item]);

  const distanceKm = useMemo(() => {
    if (!userGps) return null;
    return calculateDistanceKm(
      userGps.lat,
      userGps.lng,
      itemCoords.lat,
      itemCoords.lng
    );
  }, [userGps, itemCoords]);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [itemCoords.lat, itemCoords.lng],
      zoom: itemCoords.isExactGps ? 16 : 14,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layersRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layersRef.current = null;
    };
  }, [itemCoords.lat, itemCoords.lng, itemCoords.isExactGps]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layersRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const isFound = item.type === 'Found';
    const pinBg = isFound ? '#1F5E38' : '#7A3514';
    const pinBorder = isFound ? '#DDF3E4' : '#FFE3D5';

    const itemIcon = L.divIcon({
      className: '',
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:${pinBg};border:3px solid ${pinBorder};box-shadow:0 4px 12px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:11px;">${
        isFound ? 'F' : 'L'
      }</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const itemMarker = L.marker([itemCoords.lat, itemCoords.lng], {
      icon: itemIcon,
    }).addTo(group);

    itemMarker.bindPopup(
      `<div style="font-size:12px;line-height:1.4;">
        <strong>${item.type}: ${item.location}</strong><br/>
        <span>${item.college || 'Campus Location'}</span><br/>
        <span style="color:#6E677B;">${formatCoordsLabel(itemCoords)}</span>
      </div>`
    );

    if (itemCoords.accuracyMeters && itemCoords.accuracyMeters > 0) {
      L.circle([itemCoords.lat, itemCoords.lng], {
        radius: Math.min(itemCoords.accuracyMeters, 400),
        color: pinBg,
        fillColor: pinBg,
        fillOpacity: 0.12,
        weight: 1.5,
      }).addTo(group);
    }

    if (userGps) {
      const userIcon = L.divIcon({
        className: '',
        html: `<div style="width:22px;height:22px;border-radius:9999px;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 0 0 4px rgba(37,99,235,0.25);"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      L.marker([userGps.lat, userGps.lng], { icon: userIcon })
        .addTo(group)
        .bindPopup(
          `<div style="font-size:12px;"><strong>Your Live GPS</strong><br/>${formatCoordsLabel(
            userGps
          )}</div>`
        );

      if (userGps.accuracyMeters) {
        L.circle([userGps.lat, userGps.lng], {
          radius: Math.min(userGps.accuracyMeters, 500),
          color: '#2563EB',
          fillColor: '#2563EB',
          fillOpacity: 0.1,
          weight: 1,
        }).addTo(group);
      }

      L.polyline(
        [
          [userGps.lat, userGps.lng],
          [itemCoords.lat, itemCoords.lng],
        ],
        {
          color: '#6B4FA8',
          weight: 2,
          dashArray: '5, 6',
        }
      ).addTo(group);

      const bounds = L.latLngBounds([
        [userGps.lat, userGps.lng],
        [itemCoords.lat, itemCoords.lng],
      ]);
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
    } else {
      map.setView([itemCoords.lat, itemCoords.lng], itemCoords.isExactGps ? 16 : 14);
    }
  }, [item, itemCoords, userGps]);

  const handleCompareLiveGps = async () => {
    setGpsError('');
    setIsLocating(true);
    const result = await requestBrowserGpsLocation();
    setIsLocating(false);

    if (!result.ok) {
      setGpsError(result.error);
      return;
    }

    setUserGps(result.coords);
  };

  return (
    <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#DDF3E4] dark:bg-[#1B3227] flex items-center justify-center shrink-0">
            <Compass
              className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]"
              aria-hidden="true"
            />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'gpsTrackingTitle')}
            </h2>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              {itemCoords.isExactGps
                ? 'Exact GPS coordinates captured when this item was reported'
                : `Centered on ${item.college || 'Campus'} coordinates (${item.location})`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCompareLiveGps}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {isLocating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {isLocating ? 'Acquiring GPS...' : 'Compare with My Live GPS'}
          </span>
        </button>
      </div>

      {/* Coordinate Metadata Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
          <p className="text-[11px] font-medium text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            <span>{itemCoords.isExactGps ? 'Tagged GPS Pin' : 'Campus Pin'}</span>
          </p>
          <p className="mt-1 text-xs font-semibold font-mono-tabular text-[#393444] dark:text-[#F4EFE6]">
            {formatCoordsLabel(itemCoords)}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
          <p className="text-[11px] font-medium text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1">
            <Navigation className="w-3 h-3" aria-hidden="true" />
            <span>Campus &amp; Zone</span>
          </p>
          <p className="mt-1 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] truncate">
            {item.location} · {item.city || 'Campus'}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
          <p className="text-[11px] font-medium text-[#6E677B] dark:text-[#B6AFC2]">
            Distance from Your GPS
          </p>
          <p className="mt-1 text-xs font-semibold font-mono-tabular text-[#393444] dark:text-[#F4EFE6]">
            {distanceKm !== null
              ? `${formatDistance(distanceKm)}${
                  userGps?.accuracyMeters ? ` (±${userGps.accuracyMeters} m)` : ''
                }`
              : 'Tap "Compare with My Live GPS"'}
          </p>
        </div>
      </div>

      {gpsError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Interactive Leaflet Map */}
      <div className="rounded-2xl overflow-hidden border border-[#393444]/15 dark:border-[#F4EFE6]/15 bg-[#FFF9EF] dark:bg-[#14121B]">
        <div
          ref={mapContainerRef}
          aria-label={`Map showing ${item.title} location`}
          className="w-full h-60"
        />
      </div>
    </section>
  );
}
