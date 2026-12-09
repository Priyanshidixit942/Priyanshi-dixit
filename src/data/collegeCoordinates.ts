import { COLLEGES_BY_CITY } from './colleges';
import type { LostFoundItem, UserAccount } from '../types';

export interface CityGeoPoint {
  lat: number;
  lng: number;
  state: string;
}

export const CITY_COORDINATES: Record<string, CityGeoPoint> = {
  Mathura: { lat: 27.4924, lng: 77.6737, state: 'Uttar Pradesh' },
  Vrindavan: { lat: 27.5806, lng: 77.7006, state: 'Uttar Pradesh' },
  Agra: { lat: 27.1767, lng: 78.0081, state: 'Uttar Pradesh' },
  Aligarh: { lat: 27.8974, lng: 78.088, state: 'Uttar Pradesh' },
  Noida: { lat: 28.5355, lng: 77.391, state: 'Uttar Pradesh' },
  'Greater Noida': { lat: 28.4744, lng: 77.504, state: 'Uttar Pradesh' },
  Ghaziabad: { lat: 28.6692, lng: 77.4538, state: 'Uttar Pradesh' },
  Lucknow: { lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh' },
  Kanpur: { lat: 26.4499, lng: 80.3319, state: 'Uttar Pradesh' },
  Varanasi: { lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  Prayagraj: { lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  Meerut: { lat: 28.9845, lng: 77.7064, state: 'Uttar Pradesh' },
  Jhansi: { lat: 25.4484, lng: 78.5685, state: 'Uttar Pradesh' },
  Gorakhpur: { lat: 26.7606, lng: 83.3732, state: 'Uttar Pradesh' },
  Bareilly: { lat: 28.367, lng: 79.4304, state: 'Uttar Pradesh' },
  'New Delhi': { lat: 28.6139, lng: 77.209, state: 'Delhi' },
  Rohini: { lat: 28.7495, lng: 77.0565, state: 'Delhi' },
  Dwarka: { lat: 28.5921, lng: 77.046, state: 'Delhi' },
  'Civil Lines': { lat: 28.6776, lng: 77.2248, state: 'Delhi' },
  Okhla: { lat: 28.5358, lng: 77.2724, state: 'Delhi' },
  Mumbai: { lat: 19.076, lng: 72.8777, state: 'Maharashtra' },
  Pune: { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  Nagpur: { lat: 21.1458, lng: 79.0882, state: 'Maharashtra' },
  'Navi Mumbai': { lat: 19.033, lng: 73.0297, state: 'Maharashtra' },
  Bengaluru: { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  Manipal: { lat: 13.3525, lng: 74.7928, state: 'Karnataka' },
  Surathkal: { lat: 13.0108, lng: 74.7943, state: 'Karnataka' },
  Mangaluru: { lat: 12.9141, lng: 74.856, state: 'Karnataka' },
  Mysuru: { lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  Belagavi: { lat: 15.8497, lng: 74.4977, state: 'Karnataka' },
  Hubballi: { lat: 15.3647, lng: 75.124, state: 'Karnataka' },
  Dharwad: { lat: 15.4589, lng: 75.0078, state: 'Karnataka' },
  Chennai: { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  Kattankulathur: { lat: 12.823, lng: 80.0444, state: 'Tamil Nadu' },
  Vellore: { lat: 12.9165, lng: 79.1325, state: 'Tamil Nadu' },
  Tiruchirappalli: { lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  Coimbatore: { lat: 11.0168, lng: 76.9558, state: 'Tamil Nadu' },
  Madurai: { lat: 9.9252, lng: 78.1198, state: 'Tamil Nadu' },
  Hyderabad: { lat: 17.385, lng: 78.4867, state: 'Telangana' },
  Warangal: { lat: 17.9689, lng: 79.5941, state: 'Telangana' },
  Visakhapatnam: { lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  Vijayawada: { lat: 16.5062, lng: 80.648, state: 'Andhra Pradesh' },
  Tirupati: { lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh' },
  Mangalagiri: { lat: 16.4307, lng: 80.5683, state: 'Andhra Pradesh' },
  Jaipur: { lat: 26.9124, lng: 75.7873, state: 'Rajasthan' },
  Pilani: { lat: 28.367, lng: 75.6042, state: 'Rajasthan' },
  Jodhpur: { lat: 26.2389, lng: 73.0243, state: 'Rajasthan' },
  Udaipur: { lat: 24.5854, lng: 73.7125, state: 'Rajasthan' },
  Kota: { lat: 25.2138, lng: 75.8648, state: 'Rajasthan' },
  Ahmedabad: { lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  Gandhinagar: { lat: 23.2156, lng: 72.6369, state: 'Gujarat' },
  Surat: { lat: 21.1702, lng: 72.8311, state: 'Gujarat' },
  Vadodara: { lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  'Vallabh Vidyanagar': { lat: 22.5504, lng: 72.9238, state: 'Gujarat' },
  Kolkata: { lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  Howrah: { lat: 22.5958, lng: 88.2636, state: 'West Bengal' },
  Kharagpur: { lat: 22.346, lng: 87.232, state: 'West Bengal' },
  Durgapur: { lat: 23.5204, lng: 87.3119, state: 'West Bengal' },
  Kalyani: { lat: 22.9751, lng: 88.4345, state: 'West Bengal' },
  Chandigarh: { lat: 30.7333, lng: 76.7794, state: 'Chandigarh' },
  'Mohali (SAS Nagar)': { lat: 30.7046, lng: 76.7179, state: 'Punjab' },
  Patiala: { lat: 30.3398, lng: 76.3869, state: 'Punjab' },
  Jalandhar: { lat: 31.326, lng: 75.5762, state: 'Punjab' },
  Phagwara: { lat: 31.224, lng: 75.7708, state: 'Punjab' },
  Amritsar: { lat: 31.634, lng: 74.8723, state: 'Punjab' },
  Ropar: { lat: 30.9664, lng: 76.5331, state: 'Punjab' },
  Rupnagar: { lat: 30.9664, lng: 76.5331, state: 'Punjab' },
  Kurukshetra: { lat: 29.9695, lng: 76.8783, state: 'Haryana' },
  Gurugram: { lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  Faridabad: { lat: 28.4089, lng: 77.3178, state: 'Haryana' },
  Sonipat: { lat: 28.9931, lng: 77.0151, state: 'Haryana' },
  Rohtak: { lat: 28.8955, lng: 76.6066, state: 'Haryana' },
  Mandi: { lat: 31.7088, lng: 76.932, state: 'Himachal Pradesh' },
  Hamirpur: { lat: 31.6862, lng: 76.5213, state: 'Himachal Pradesh' },
  Shimla: { lat: 31.1048, lng: 77.1734, state: 'Himachal Pradesh' },
  Waknaghat: { lat: 31.0154, lng: 77.0706, state: 'Himachal Pradesh' },
  Roorkee: { lat: 29.8543, lng: 77.888, state: 'Uttarakhand' },
  Dehradun: { lat: 30.3165, lng: 78.0322, state: 'Uttarakhand' },
  Srinagar: { lat: 34.0837, lng: 74.7973, state: 'Jammu and Kashmir' },
  Jammu: { lat: 32.7266, lng: 74.857, state: 'Jammu and Kashmir' },
  Katra: { lat: 32.9915, lng: 74.9318, state: 'Jammu and Kashmir' },
  Patna: { lat: 25.5941, lng: 85.1376, state: 'Bihar' },
  Bihta: { lat: 25.5579, lng: 84.8693, state: 'Bihar' },
  Gaya: { lat: 24.7914, lng: 85.0002, state: 'Bihar' },
  Bhagalpur: { lat: 25.2425, lng: 86.9842, state: 'Bihar' },
  Muzaffarpur: { lat: 26.1209, lng: 85.3647, state: 'Bihar' },
  Ranchi: { lat: 23.3441, lng: 85.3096, state: 'Jharkhand' },
  Mesra: { lat: 23.4123, lng: 85.4399, state: 'Jharkhand' },
  Dhanbad: { lat: 23.7957, lng: 86.4304, state: 'Jharkhand' },
  Jamshedpur: { lat: 22.8046, lng: 86.2029, state: 'Jharkhand' },
  Bhubaneswar: { lat: 20.2961, lng: 85.8245, state: 'Odisha' },
  Rourkela: { lat: 22.2604, lng: 84.8536, state: 'Odisha' },
  Cuttack: { lat: 20.4625, lng: 85.883, state: 'Odisha' },
  Raipur: { lat: 21.2514, lng: 81.6296, state: 'Chhattisgarh' },
  Bhilai: { lat: 21.1938, lng: 81.3509, state: 'Chhattisgarh' },
  Bhopal: { lat: 23.2599, lng: 77.4126, state: 'Madhya Pradesh' },
  Indore: { lat: 22.7196, lng: 75.8577, state: 'Madhya Pradesh' },
  Gwalior: { lat: 26.2183, lng: 78.1828, state: 'Madhya Pradesh' },
  Jabalpur: { lat: 23.1815, lng: 79.9864, state: 'Madhya Pradesh' },
  Guwahati: { lat: 26.1445, lng: 91.7362, state: 'Assam' },
  Silchar: { lat: 24.8333, lng: 92.7789, state: 'Assam' },
  Tezpur: { lat: 26.6528, lng: 92.7926, state: 'Assam' },
  Shillong: { lat: 25.5788, lng: 91.8933, state: 'Meghalaya' },
  Agartala: { lat: 23.8315, lng: 91.2868, state: 'Tripura' },
  Imphal: { lat: 24.817, lng: 93.9368, state: 'Manipur' },
  Aizawl: { lat: 23.7271, lng: 92.7176, state: 'Mizoram' },
  Gangtok: { lat: 27.3314, lng: 88.6138, state: 'Sikkim' },
  Itanagar: { lat: 27.0844, lng: 93.6053, state: 'Arunachal Pradesh' },
  Panaji: { lat: 15.4909, lng: 73.8278, state: 'Goa' },
  Ponda: { lat: 15.4024, lng: 74.0078, state: 'Goa' },
  Zuarinagar: { lat: 15.3911, lng: 73.8782, state: 'Goa' },
  Puducherry: { lat: 11.9416, lng: 79.8083, state: 'Puducherry' },
  Karaikal: { lat: 10.9254, lng: 79.838, state: 'Puducherry' },
};

const EXACT_CAMPUS_COORDS: Record<string, { lat: number; lng: number }> = {
  'GLA University, Mathura': { lat: 27.6057, lng: 77.5933 },
  'Indian Institute of Technology (IIT), Bombay': { lat: 19.1334, lng: 72.9133 },
  'Indian Institute of Technology (IIT), Delhi': { lat: 28.5459, lng: 77.1926 },
  'Indian Institute of Technology (IIT), Madras': { lat: 12.9915, lng: 80.2337 },
  'Indian Institute of Technology (IIT), Kanpur': { lat: 26.5123, lng: 80.2329 },
  'Indian Institute of Technology (IIT), Kharagpur': { lat: 22.3149, lng: 87.3105 },
  'Indian Institute of Technology (IIT), Roorkee': { lat: 29.8649, lng: 77.8965 },
  'Indian Institute of Technology (IIT), Guwahati': { lat: 26.1879, lng: 91.6916 },
  'Indian Institute of Science (IISc), Bengaluru': { lat: 13.0219, lng: 77.5671 },
  'Banaras Hindu University (BHU), Varanasi': { lat: 25.2677, lng: 82.9913 },
  'Aligarh Muslim University (AMU), Aligarh': { lat: 27.9135, lng: 78.0782 },
};

export interface CollegeMapEntry {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  lostCount: number;
  foundCount: number;
  activeCount: number;
  totalCount: number;
  isCustom?: boolean;
}

export function getCoordinatesForCollege(
  collegeName: string,
  city?: string,
  indexInCity = 0
): { lat: number; lng: number; state: string } {
  const exact = EXACT_CAMPUS_COORDS[collegeName];
  const cityMeta = city ? CITY_COORDINATES[city] : undefined;

  if (exact) {
    return {
      lat: exact.lat,
      lng: exact.lng,
      state: cityMeta?.state || 'India',
    };
  }

  if (cityMeta) {
    // Deterministic slight radial offset so multiple colleges in one city stay distinct
    const angle = indexInCity * 1.15;
    const radius = indexInCity === 0 ? 0 : 0.014 + Math.floor(indexInCity / 5) * 0.009;
    return {
      lat: Number((cityMeta.lat + Math.sin(angle) * radius).toFixed(5)),
      lng: Number((cityMeta.lng + Math.cos(angle) * radius).toFixed(5)),
      state: cityMeta.state,
    };
  }

  // Try matching any known city inside the college name
  const lower = collegeName.toLowerCase();
  for (const [knownCity, geo] of Object.entries(CITY_COORDINATES)) {
    if (lower.includes(knownCity.toLowerCase())) {
      return {
        lat: Number((geo.lat + 0.01).toFixed(5)),
        lng: Number((geo.lng + 0.01).toFixed(5)),
        state: geo.state,
      };
    }
  }

  // Fallback central India point
  return { lat: 23.2599, lng: 77.4126, state: 'India' };
}

export function buildAllCollegesMapEntries(
  items: LostFoundItem[],
  users: UserAccount[],
  currentUser?: UserAccount | null
): CollegeMapEntry[] {
  const entryMap = new Map<string, CollegeMapEntry>();

  // 1. Add all bundled colleges from COLLEGES_BY_CITY
  for (const [city, collegeList] of Object.entries(COLLEGES_BY_CITY)) {
    collegeList.forEach((collegeName, idx) => {
      const key = collegeName.trim().toLowerCase();
      if (entryMap.has(key)) return;
      const geo = getCoordinatesForCollege(collegeName, city, idx);
      entryMap.set(key, {
        id: `col_${city.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${idx}`,
        name: collegeName,
        city,
        state: geo.state,
        lat: geo.lat,
        lng: geo.lng,
        lostCount: 0,
        foundCount: 0,
        activeCount: 0,
        totalCount: 0,
      });
    });
  }

  // 2. Include any custom user/currentUser colleges not in bundled list
  const extraProfiles = [...users, ...(currentUser ? [currentUser] : [])];
  for (const prof of extraProfiles) {
    if (!prof.college) continue;
    const key = prof.college.trim().toLowerCase();
    if (!entryMap.has(key)) {
      const geo = getCoordinatesForCollege(prof.college, prof.city, 1);
      entryMap.set(key, {
        id: `col_custom_${key.replace(/[^a-z0-9]/g, '_').slice(0, 24)}`,
        name: prof.college,
        city: prof.city || 'Campus',
        state: prof.state || geo.state,
        lat: geo.lat,
        lng: geo.lng,
        lostCount: 0,
        foundCount: 0,
        activeCount: 0,
        totalCount: 0,
        isCustom: true,
      });
    }
  }

  // 3. Aggregate item statistics per college
  for (const item of items) {
    if (item.status === 'Archived') continue;
    const collegeName = item.college || 'GLA University, Mathura';
    const key = collegeName.trim().toLowerCase();
    let entry = entryMap.get(key);
    if (!entry) {
      const geo = getCoordinatesForCollege(collegeName, item.city, 2);
      entry = {
        id: `col_item_${key.replace(/[^a-z0-9]/g, '_').slice(0, 24)}`,
        name: collegeName,
        city: item.city || 'Campus',
        state: item.state || geo.state,
        lat: geo.lat,
        lng: geo.lng,
        lostCount: 0,
        foundCount: 0,
        activeCount: 0,
        totalCount: 0,
        isCustom: true,
      };
      entryMap.set(key, entry);
    }

    if (item.type === 'Lost') entry.lostCount += 1;
    if (item.type === 'Found') entry.foundCount += 1;
    if (item.status === 'Active') entry.activeCount += 1;
    entry.totalCount += 1;
  }

  return Array.from(entryMap.values()).sort((a, b) => {
    if (a.name === 'GLA University, Mathura') return -1;
    if (b.name === 'GLA University, Mathura') return 1;
    if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
    return a.name.localeCompare(b.name, 'en-IN');
  });
}
