import type { GpsCoordinates } from '../types';
import type { CollegeMapEntry } from '../data/collegeCoordinates';

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km: number): string {
  if (!Number.isFinite(km)) return '—';
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  if (km < 10) {
    return `${km.toFixed(1)} km`;
  }
  return `${Math.round(km).toLocaleString('en-IN')} km`;
}

export function formatCoordsLabel(coords: Pick<GpsCoordinates, 'lat' | 'lng'>): string {
  return `${coords.lat.toFixed(4)}° N, ${coords.lng.toFixed(4)}° E`;
}

export function findNearestColleges(
  lat: number,
  lng: number,
  colleges: CollegeMapEntry[],
  limit = 6
): Array<CollegeMapEntry & { distanceKm: number }> {
  return colleges
    .map((college) => ({
      ...college,
      distanceKm: calculateDistanceKm(lat, lng, college.lat, college.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function requestBrowserGpsLocation(): Promise<
  { ok: true; coords: GpsCoordinates } | { ok: false; error: string }
> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve({
        ok: false,
        error: 'GPS geolocation is not supported by this browser.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          coords: {
            lat: Number(position.coords.latitude.toFixed(6)),
            lng: Number(position.coords.longitude.toFixed(6)),
            accuracyMeters: Math.round(position.coords.accuracy),
            capturedAt: new Date().toISOString(),
            source: 'gps',
          },
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({
            ok: false,
            error:
              'Location permission was denied. Enable browser location access to use live GPS.',
          });
          return;
        }
        if (err.code === err.TIMEOUT) {
          resolve({
            ok: false,
            error: 'GPS request timed out. Please try again outdoors or near a window.',
          });
          return;
        }
        resolve({
          ok: false,
          error: 'Unable to determine your live GPS position right now.',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  });
}
