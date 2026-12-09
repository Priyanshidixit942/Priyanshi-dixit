export interface IndiaLocationRecord {
  state: string;
  district: string;
  city: string;
  type: string;
}

export interface StateUtMeta {
  name: string;
  kind: 'State' | 'Union Territory';
  slug: string;
  loader: () => Promise<{ default: IndiaLocationRecord[] }>;
}

export const OTHER_OPTION = 'Other / Not Listed';

export const INDIA_STATES_AND_UTS: StateUtMeta[] = [
  // 28 States (alphabetical)
  { name: 'Andhra Pradesh', kind: 'State', slug: 'andhra-pradesh', loader: () => import('./andhra-pradesh.json') },
  { name: 'Arunachal Pradesh', kind: 'State', slug: 'arunachal-pradesh', loader: () => import('./arunachal-pradesh.json') },
  { name: 'Assam', kind: 'State', slug: 'assam', loader: () => import('./assam.json') },
  { name: 'Bihar', kind: 'State', slug: 'bihar', loader: () => import('./bihar.json') },
  { name: 'Chhattisgarh', kind: 'State', slug: 'chhattisgarh', loader: () => import('./chhattisgarh.json') },
  { name: 'Goa', kind: 'State', slug: 'goa', loader: () => import('./goa.json') },
  { name: 'Gujarat', kind: 'State', slug: 'gujarat', loader: () => import('./gujarat.json') },
  { name: 'Haryana', kind: 'State', slug: 'haryana', loader: () => import('./haryana.json') },
  { name: 'Himachal Pradesh', kind: 'State', slug: 'himachal-pradesh', loader: () => import('./himachal-pradesh.json') },
  { name: 'Jharkhand', kind: 'State', slug: 'jharkhand', loader: () => import('./jharkhand.json') },
  { name: 'Karnataka', kind: 'State', slug: 'karnataka', loader: () => import('./karnataka.json') },
  { name: 'Kerala', kind: 'State', slug: 'kerala', loader: () => import('./kerala.json') },
  { name: 'Madhya Pradesh', kind: 'State', slug: 'madhya-pradesh', loader: () => import('./madhya-pradesh.json') },
  { name: 'Maharashtra', kind: 'State', slug: 'maharashtra', loader: () => import('./maharashtra.json') },
  { name: 'Manipur', kind: 'State', slug: 'manipur', loader: () => import('./manipur.json') },
  { name: 'Meghalaya', kind: 'State', slug: 'meghalaya', loader: () => import('./meghalaya.json') },
  { name: 'Mizoram', kind: 'State', slug: 'mizoram', loader: () => import('./mizoram.json') },
  { name: 'Nagaland', kind: 'State', slug: 'nagaland', loader: () => import('./nagaland.json') },
  { name: 'Odisha', kind: 'State', slug: 'odisha', loader: () => import('./odisha.json') },
  { name: 'Punjab', kind: 'State', slug: 'punjab', loader: () => import('./punjab.json') },
  { name: 'Rajasthan', kind: 'State', slug: 'rajasthan', loader: () => import('./rajasthan.json') },
  { name: 'Sikkim', kind: 'State', slug: 'sikkim', loader: () => import('./sikkim.json') },
  { name: 'Tamil Nadu', kind: 'State', slug: 'tamil-nadu', loader: () => import('./tamil-nadu.json') },
  { name: 'Telangana', kind: 'State', slug: 'telangana', loader: () => import('./telangana.json') },
  { name: 'Tripura', kind: 'State', slug: 'tripura', loader: () => import('./tripura.json') },
  { name: 'Uttar Pradesh', kind: 'State', slug: 'uttar-pradesh', loader: () => import('./uttar-pradesh.json') },
  { name: 'Uttarakhand', kind: 'State', slug: 'uttarakhand', loader: () => import('./uttarakhand.json') },
  { name: 'West Bengal', kind: 'State', slug: 'west-bengal', loader: () => import('./west-bengal.json') },
  // 8 Union Territories (alphabetical)
  { name: 'Andaman and Nicobar Islands', kind: 'Union Territory', slug: 'andaman-and-nicobar-islands', loader: () => import('./andaman-and-nicobar-islands.json') },
  { name: 'Chandigarh', kind: 'Union Territory', slug: 'chandigarh', loader: () => import('./chandigarh.json') },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', kind: 'Union Territory', slug: 'dadra-and-nagar-haveli-and-daman-and-diu', loader: () => import('./dadra-and-nagar-haveli-and-daman-and-diu.json') },
  { name: 'Delhi', kind: 'Union Territory', slug: 'delhi', loader: () => import('./delhi.json') },
  { name: 'Jammu and Kashmir', kind: 'Union Territory', slug: 'jammu-and-kashmir', loader: () => import('./jammu-and-kashmir.json') },
  { name: 'Ladakh', kind: 'Union Territory', slug: 'ladakh', loader: () => import('./ladakh.json') },
  { name: 'Lakshadweep', kind: 'Union Territory', slug: 'lakshadweep', loader: () => import('./lakshadweep.json') },
  { name: 'Puducherry', kind: 'Union Territory', slug: 'puducherry', loader: () => import('./puducherry.json') },
];

const stateCache = new Map<string, IndiaLocationRecord[]>();

export async function loadLocationsForState(
  stateName: string
): Promise<IndiaLocationRecord[]> {
  if (!stateName || stateName === OTHER_OPTION) return [];
  const cached = stateCache.get(stateName);
  if (cached) return cached;

  const meta = INDIA_STATES_AND_UTS.find((s) => s.name === stateName);
  if (!meta) return [];

  const mod = await meta.loader();
  const deduped = new Map<string, IndiaLocationRecord>();
  for (const row of mod.default) {
    const key = `${row.district.toLowerCase()}::${row.city.toLowerCase()}`;
    if (!deduped.has(key)) {
      deduped.set(key, row);
    }
  }
  const cleanList = Array.from(deduped.values());
  stateCache.set(stateName, cleanList);
  return cleanList;
}

export function extractDistricts(records: IndiaLocationRecord[]): string[] {
  const unique = new Set<string>();
  for (const r of records) {
    if (r.district) unique.add(r.district);
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, 'en-IN'));
}

export function extractCitiesForDistrict(
  records: IndiaLocationRecord[],
  district: string
): Array<{ city: string; type: string }> {
  if (!district || district === OTHER_OPTION) return [];
  const seen = new Map<string, { city: string; type: string }>();
  for (const r of records) {
    if (r.district === district && r.city) {
      const key = r.city.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, { city: r.city, type: r.type });
      }
    }
  }
  return Array.from(seen.values()).sort((a, b) =>
    a.city.localeCompare(b.city, 'en-IN')
  );
}
