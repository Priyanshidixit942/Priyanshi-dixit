import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, LOCATIONS } from '../data/sampleData';
import type {
  GpsCoordinates,
  ItemCategory,
  ItemLocation,
  ItemType,
  LanguageCode,
  LostFoundItem,
  UserAccount,
} from '../types';
import {
  detectSensitivePrivacyInfo,
  maskSensitivePrivacyInfo,
} from '../utils/aiMockHelper';
import {
  findPotentialDuplicates,
  type DuplicateCandidate,
} from '../utils/duplicateDetection';
import {
  formatCoordsLabel,
  requestBrowserGpsLocation,
} from '../utils/gpsUtils';
import { compressImageToDataUrl } from '../utils/imageCompression';
import { t } from '../utils/i18n';
import { getItems } from '../utils/storage';

interface ReportItemPageProps {
  currentUser: UserAccount;
  existingItems: LostFoundItem[];
  presetType?: ItemType;
  language: LanguageCode;
  descriptionDraft: string;
  onDescriptionDraftChange: (text: string) => void;
  appliedSuggestions: {
    category?: ItemCategory;
    location?: ItemLocation | null;
    nonce: number;
  } | null;
  onSubmitNewItem: (
    itemData: Omit<LostFoundItem, 'id' | 'created_at' | 'status'>,
    photoDataUrl?: string
  ) => { ok: boolean; error?: string };
  onViewExistingItem: (itemId: string) => void;
  onCancel: () => void;
}

export function ReportItemPage({
  currentUser,
  existingItems,
  presetType,
  language,
  descriptionDraft,
  onDescriptionDraftChange,
  appliedSuggestions,
  onSubmitNewItem,
  onViewExistingItem,
  onCancel,
}: ReportItemPageProps) {
  const [type, setType] = useState<ItemType>(presetType || 'Found');
  const [category, setCategory] = useState<ItemCategory>('Stationery');
  const [location, setLocation] = useState<ItemLocation>('Library');
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState(descriptionDraft);
  const [isUrgent, setIsUrgent] = useState(false);
  const [duplicateWarnings, setDuplicateWarnings] = useState<DuplicateCandidate[]>([]);

  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoMeta, setPhotoMeta] = useState<{
    name: string;
    sizeNote: string;
  } | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [gpsCoords, setGpsCoords] = useState<GpsCoordinates | null>(null);
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (presetType) {
      setType(presetType);
      if (presetType === 'Found') setIsUrgent(false);
    }
  }, [presetType]);

  useEffect(() => {
    setDescription(descriptionDraft);
  }, [descriptionDraft]);

  useEffect(() => {
    if (!appliedSuggestions) return;
    if (appliedSuggestions.category) {
      setCategory(appliedSuggestions.category);
    }
    if (appliedSuggestions.location) {
      setLocation(appliedSuggestions.location);
    }
  }, [appliedSuggestions]);

  const privacyScan = detectSensitivePrivacyInfo(description);

  const possibleLostMatches = useMemo(() => {
    if (type !== 'Found') return [];
    const storedItems = getItems();
    const source = storedItems.length > 0 ? storedItems : existingItems;
    return source.filter(
      (it) =>
        it.type === 'Lost' &&
        it.status === 'Active' &&
        it.category === category &&
        it.location === location
    );
  }, [type, category, location, existingItems]);

  const handleDescriptionChange = (value: string) => {
    setFormError('');
    setDuplicateWarnings([]);
    setDescription(value);
    onDescriptionDraftChange(value);
  };

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    setIsProcessingPhoto(true);
    const result = await compressImageToDataUrl(file);
    setIsProcessingPhoto(false);

    if (!result.ok || !result.dataUrl) {
      setPhotoError(result.error || 'Could not process selected photo.');
      e.target.value = '';
      return;
    }

    setPhotoDataUrl(result.dataUrl);
    setPhotoMeta({
      name: file.name,
      sizeNote: `Optimized to ~${result.compressedSizeKB} KB (from ${result.originalSizeKB} KB)`,
    });
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl('');
    setPhotoMeta(null);
    setPhotoError('');
  };

  const handleCaptureGps = async () => {
    setGpsError('');
    setIsCapturingGps(true);
    const res = await requestBrowserGpsLocation();
    setIsCapturingGps(false);
    if (!res.ok) {
      setGpsError(res.error);
      return;
    }
    setGpsCoords(res.coords);
  };

  const finalizeSubmit = () => {
    const maskedDescription = maskSensitivePrivacyInfo(description.trim());
    const res = onSubmitNewItem(
      {
        reporter_id: currentUser.id,
        type,
        category,
        location,
        title: title.trim(),
        description: maskedDescription,
        color: color.trim() || undefined,
        brand: brand.trim() || undefined,
        gps: gpsCoords || undefined,
        urgent: type === 'Lost' ? isUrgent : false,
        state: currentUser.state,
        district: currentUser.district,
        city: currentUser.city,
        college: currentUser.college,
      },
      photoDataUrl || undefined
    );

    if (!res.ok) {
      setFormError(res.error || 'Unable to save item. Please try again.');
    } else {
      onDescriptionDraftChange('');
      setDuplicateWarnings([]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter an Item Title.');
      return;
    }
    if (title.trim().length < 3) {
      setFormError('Item Title should be at least 3 characters long.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please provide a clear Description of the item.');
      return;
    }
    if (description.trim().length < 8) {
      setFormError('Description should be at least 8 characters long.');
      return;
    }

    // Check for similar active reports before creating duplicate entries
    if (duplicateWarnings.length === 0) {
      const candidates = findPotentialDuplicates(
        title,
        category,
        description,
        existingItems
      );
      if (candidates.length > 0) {
        setDuplicateWarnings(candidates);
        return;
      }
    }

    finalizeSubmit();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 sm:p-8 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
        <div className="border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'navReport')}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E677B] dark:text-[#B6AFC2]">
            Share accurate item details for {currentUser.college} so campus members
            can identify and verify ownership safely.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-2xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-sm text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {/* Item Type */}
          <div>
            <span className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-2">
              Item Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setType('Lost');
                  setDuplicateWarnings([]);
                }}
                className={`py-3 px-4 rounded-2xl text-sm font-semibold border transition-colors cursor-pointer ${
                  type === 'Lost'
                    ? 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/30'
                    : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/15 dark:border-[#F4EFE6]/15'
                }`}
              >
                Lost Item
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('Found');
                  setIsUrgent(false);
                  setDuplicateWarnings([]);
                }}
                className={`py-3 px-4 rounded-2xl text-sm font-semibold border transition-colors cursor-pointer ${
                  type === 'Found'
                    ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/30'
                    : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/15 dark:border-[#F4EFE6]/15'
                }`}
              >
                Found Item
              </button>
            </div>
          </div>

          {/* Urgent Lost Item Toggle */}
          {type === 'Lost' && (
            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFE3D5]/55 dark:bg-[#38231D] border border-[#8B421A]/20 cursor-pointer">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#7A3514] rounded cursor-pointer"
              />
              <div>
                <p className="text-xs font-bold text-[#7A3514] dark:text-[#FFD6C2]">
                  Mark as Urgent Lost Item
                </p>
                <p className="text-[11px] text-[#393444]/80 dark:text-[#F4EFE6]/80 mt-0.5">
                  Highlights this report with an Urgent badge on campus dashboards
                  (e.g., exam ID card, keys, spectacles, or important documents).
                </p>
              </div>
            </label>
          )}

          {/* Category & Campus Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="report-category"
                className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
              >
                Category
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ItemCategory);
                  setDuplicateWarnings([]);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-location"
                className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
              >
                Campus Location
              </label>
              <select
                id="report-location"
                value={location}
                onChange={(e) => setLocation(e.target.value as ItemLocation)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Smart "Possible Match" Alert for Found Items */}
          {type === 'Found' && possibleLostMatches.length > 0 && (
            <div
              role="status"
              className="p-4 rounded-2xl bg-[#E9DDFB]/65 dark:bg-[#2B2440] border border-[#6B4FA8]/25 dark:border-[#D5C3FA]/25 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className="w-4 h-4 text-[#6B4FA8] dark:text-[#D5C3FA] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                    Possible Match Found! Someone recently reported losing a similar item at this location.
                  </p>
                  <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                    {possibleLostMatches.length} active Lost report(s) match {category} at {location}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {possibleLostMatches.slice(0, 3).map((matchItem) => (
                  <button
                    key={matchItem.id}
                    type="button"
                    onClick={() => onViewExistingItem(matchItem.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#1E1B28] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 hover:bg-white cursor-pointer"
                  >
                    <span>Inspect: {matchItem.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Item Title */}
          <div>
            <label
              htmlFor="report-title"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Item Title
            </label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => {
                setFormError('');
                setDuplicateWarnings([]);
                setTitle(e.target.value);
              }}
              placeholder="e.g., Stainless Steel Bottle or Engineering Physics Notebook"
              maxLength={80}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/65 dark:placeholder:text-[#B6AFC2]/65"
            />
          </div>

          {/* Optional Colour & Brand for Smart Match Engine */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="report-color"
                className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
              >
                Colour (Optional · Helps Smart Match)
              </label>
              <input
                id="report-color"
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g., Blue, Black, Silver"
                maxLength={40}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/65 dark:placeholder:text-[#B6AFC2]/65"
              />
            </div>

            <div>
              <label
                htmlFor="report-brand"
                className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
              >
                Brand (Optional · Helps Smart Match)
              </label>
              <input
                id="report-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g., Milton, Casio, Boat, Classmate"
                maxLength={40}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/65 dark:placeholder:text-[#B6AFC2]/65"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="report-description"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="report-description"
              rows={4}
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="Describe colour, brand, or where on campus it was misplaced or found (avoid sharing your phone number or email)."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/65 dark:placeholder:text-[#B6AFC2]/65"
            />

            {privacyScan.hasWarning && (
              <div
                role="alert"
                className="mt-2 p-3 rounded-xl bg-[#FFE3D5] dark:bg-[#462A20] border border-[#8B421A]/20 text-xs text-[#7A3514] dark:text-[#FFD6C2] flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{privacyScan.warningMessage}</span>
              </div>
            )}
          </div>

          {/* Real Browser GPS Pin Capture (Optional) */}
          <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <p className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1F5E38] dark:text-[#9BE3B6]" aria-hidden="true" />
                  <span>GPS Coordinates (Optional · Live Device Location)</span>
                </p>
                <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                  Tag the exact latitude and longitude where the item was lost or found so it appears on the campus GPS map.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {gpsCoords && (
                  <button
                    type="button"
                    onClick={() => {
                      setGpsCoords(null);
                      setGpsError('');
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                  >
                    Clear Pin
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  disabled={isCapturingGps}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border border-[#1F5E38]/20 disabled:opacity-60 cursor-pointer"
                >
                  {isCapturingGps ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {isCapturingGps
                      ? 'Detecting GPS...'
                      : gpsCoords
                      ? 'Refresh GPS Pin'
                      : 'Tag My Current GPS'}
                  </span>
                </button>
              </div>
            </div>

            {gpsCoords && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#174A2B] dark:text-[#9BE3B6]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formatCoordsLabel(gpsCoords)}</span>
                {gpsCoords.accuracyMeters && (
                  <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                    (±{gpsCoords.accuracyMeters} m)
                  </span>
                )}
              </div>
            )}

            {gpsError && (
              <p role="alert" className="text-xs font-medium text-[#8A2346] dark:text-[#F8B6CB]">
                {gpsError}
              </p>
            )}
          </div>

          {/* Photo Upload */}
          <div>
            <label
              htmlFor="report-photo"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Photo Upload (Optional · JPG, JPEG, PNG, WEBP)
            </label>

            {!photoDataUrl ? (
              <label
                htmlFor="report-photo"
                className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-dashed border-[#393444]/25 dark:border-[#F4EFE6]/25 hover:bg-[#E9DDFB]/25 dark:hover:bg-[#352C50]/40 transition-colors cursor-pointer text-center"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#E9DDFB] dark:bg-[#352C50] flex items-center justify-center">
                  <ImagePlus
                    className="w-5 h-5 text-[#393444] dark:text-[#F4EFE6]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    {isProcessingPhoto
                      ? 'Resizing and optimizing photo...'
                      : 'Click to select an item photograph'}
                  </p>
                  <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                    Photos are automatically compressed for browser storage
                  </p>
                </div>
                <input
                  id="report-photo"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 p-4 space-y-3">
                <div className="overflow-hidden rounded-xl border border-[#393444]/10 bg-white dark:bg-[#14121B]">
                  <img
                    src={photoDataUrl}
                    alt="Uploaded item preview"
                    className="w-full max-h-64 object-contain mx-auto"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#1F5E38] dark:text-[#9BE3B6]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-medium text-[#393444] dark:text-[#F4EFE6]">
                      {photoMeta?.name}
                    </span>
                    <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                      ({photoMeta?.sizeNote})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove Photo</span>
                  </button>
                </div>
              </div>
            )}

            {photoError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#8A2346] dark:text-[#F8B6CB]">
                {photoError}
              </p>
            )}
          </div>

          {/* Duplicate Item Detection Warning Panel */}
          {duplicateWarnings.length > 0 && (
            <div
              role="region"
              aria-label="Possible duplicate item reports"
              className="p-4 rounded-2xl bg-[#FFE3D5]/75 dark:bg-[#3B2620] border border-[#8B421A]/30 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="w-5 h-5 text-[#7A3514] dark:text-[#FFD6C2] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-[#7A3514] dark:text-[#FFD6C2]">
                    Possible Similar Active Item(s) Found
                  </h2>
                  <p className="text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85 mt-0.5">
                    Review these existing active reports before posting a duplicate,
                    or click &ldquo;Submit Anyway&rdquo; if yours is a separate item.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {duplicateWarnings.map(({ item, reason }) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-white/90 dark:bg-[#1E1B28] border border-[#393444]/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                        {item.title} ({item.type})
                      </p>
                      <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
                        {item.location} · {reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewExistingItem(item.id)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDuplicateWarnings([])}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 cursor-pointer"
                >
                  Edit Report
                </button>
                <button
                  type="button"
                  onClick={finalizeSubmit}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7A3514] text-white hover:opacity-90 cursor-pointer"
                >
                  Continue &amp; Submit Anyway
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#FFF9EF] dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 dark:border-[#F4EFE6]/15 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessingPhoto}
              className="px-6 py-2.5 rounded-2xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
