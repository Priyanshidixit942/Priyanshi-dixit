import type { ItemClaim, LostFoundItem, UserAccount } from '../types';

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  // Mitigate spreadsheet CSV formula injection on leading =, +, -, @
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates sanitized CSV content for lost & found items.
 * Never includes reporter emails, phone numbers, roll numbers, or passwords.
 */
export function buildItemsCsv(items: LostFoundItem[]): string {
  const headers = [
    'Item ID',
    'Title',
    'Type',
    'Category',
    'Campus Location',
    'Status',
    'Urgent',
    'State/UT',
    'District',
    'City/Town',
    'College/University',
    'Reported Date',
    'Description',
  ];

  const rows = items.map((item) =>
    [
      item.id,
      item.title,
      item.type,
      item.category,
      item.location,
      item.status,
      item.urgent ? 'Yes' : 'No',
      item.state || '',
      item.district || '',
      item.city || '',
      item.college || '',
      item.created_at,
      item.description,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function exportItemsToCsv(items: LostFoundItem[]): void {
  const csv = buildItemsCsv(items);
  const stamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(`campus-lost-found-items-${stamp}.csv`, csv);
}

/**
 * Generates sanitized CSV content for claims.
 * Excludes passwords, emails, phone numbers, roll numbers, and confidential private_proof.
 */
export function buildClaimsCsv(
  claims: ItemClaim[],
  items: LostFoundItem[],
  users: UserAccount[]
): string {
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const userMap = new Map(users.map((u) => [u.id, u]));

  const headers = [
    'Claim ID',
    'Item ID',
    'Item Title',
    'Item Category',
    'Claimant Name',
    'Claim Status',
    'Submitted Date',
  ];

  const rows = claims.map((claim) => {
    const item = itemMap.get(claim.item_id);
    const claimant = userMap.get(claim.claimant_id);
    return [
      claim.id,
      claim.item_id,
      item?.title || 'Reported Item',
      item?.category || '',
      claimant?.name || 'Registered Student',
      claim.status,
      claim.created_at,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function exportClaimsToCsv(
  claims: ItemClaim[],
  items: LostFoundItem[],
  users: UserAccount[]
): void {
  const csv = buildClaimsCsv(claims, items, users);
  const stamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(`campus-lost-found-claims-${stamp}.csv`, csv);
}
