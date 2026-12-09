import { useEffect, useState, type CSSProperties } from 'react';
import type { LanguageCode, UserRole } from '../types';

export interface CampusStickerItem {
  id: string;
  label: string;
  labelHi: string;
  caption: string;
  captionHi: string;
  tilt: string;
  variant: 'float' | 'sway';
  delay: string;
}

const STICKER_ITEMS: CampusStickerItem[] = [
  {
    id: 'finder',
    label: 'Yahin Kahin Pin',
    labelHi: 'यहीं कहीं पिन',
    caption: 'Spot something around campus? Tag its exact zone on Yahin Kahin!',
    captionHi: 'कैंपस में कुछ मिला? यहीं कहीं पर उसकी सही लोकेशन जोड़ें!',
    tilt: '-5deg',
    variant: 'float',
    delay: '0s',
  },
  {
    id: 'idcard',
    label: 'College ID',
    labelHi: 'कॉलेज आईडी',
    caption: 'Lost ID Card? Mark it Urgent so Help-Desk flags it immediately.',
    captionHi: 'आईडी कार्ड खो गया? तुरंत अर्जेंट टैग करें ताकि हेल्प-डेस्क ध्यान दे।',
    tilt: '4deg',
    variant: 'sway',
    delay: '0.45s',
  },
  {
    id: 'keys',
    label: 'Hostel Keys',
    labelHi: 'हॉस्टल की चाबियाँ',
    caption: 'Hostel & bike keys — one of the most quickly returned items!',
    captionHi: 'हॉस्टल और बाइक की चाबियाँ — सबसे जल्दी लौटाए जाने वाले सामान!',
    tilt: '-4deg',
    variant: 'float',
    delay: '0.85s',
  },
  {
    id: 'bottle',
    label: 'Steel Bottle',
    labelHi: 'स्टील की बोतल',
    caption: 'Left in the canteen or library? Check sightings & handover updates.',
    captionHi: 'कैंटीन या लाइब्रेरी में छूटी? साइटिंग और हैंडओवर अपडेट देखें।',
    tilt: '5deg',
    variant: 'sway',
    delay: '1.15s',
  },
  {
    id: 'earbuds',
    label: 'Earbuds Case',
    labelHi: 'ईयरबड्स केस',
    caption: 'Describe colour & tiny scratches privately — never share phone numbers.',
    captionHi: 'रंग और निशान प्राइवेट प्रूफ़ में लिखें — फ़ोन नंबर साझा न करें।',
    tilt: '-3deg',
    variant: 'float',
    delay: '1.45s',
  },
  {
    id: 'verified',
    label: 'Help-Desk Verified',
    labelHi: 'हेल्प-डेस्क सत्यापित',
    caption: 'All handovers happen safely at the official Campus Help-Desk counter.',
    captionHi: 'सभी हैंडओवर सुरक्षित रूप से कैंपस हेल्प-डेस्क काउंटर पर होते हैं।',
    tilt: '4deg',
    variant: 'sway',
    delay: '0.25s',
  },
];

function StickerGraphic({ id }: { id: string }) {
  switch (id) {
    case 'finder':
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          {/* Die-cut sticker border */}
          <circle cx="36" cy="36" r="32" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <circle cx="36" cy="36" r="28" fill="#E9DDFB" />
          {/* Cute map pin */}
          <path
            d="M36 16C29.9 16 25 20.8 25 26.8C25 34.4 36 46 36 46C36 46 47 34.4 47 26.8C47 20.8 42.1 16 36 16Z"
            fill="#DDF3E4"
            stroke="#393444"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Cute face inside pin */}
          <circle cx="33" cy="26" r="1.4" fill="#393444" />
          <circle cx="39" cy="26" r="1.4" fill="#393444" />
          <path
            d="M33.8 29.2C34.8 30.4 37.2 30.4 38.2 29.2"
            stroke="#393444"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Magnifying glass handle */}
          <circle
            cx="45"
            cy="43"
            r="7.5"
            fill="#FFF9EF"
            stroke="#393444"
            strokeWidth="2.1"
          />
          <path
            d="M50.5 48.5L56 54"
            stroke="#393444"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M42.5 43L44.2 44.7L47.8 41.2"
            stroke="#1F5E38"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'idcard':
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          <rect x="7" y="7" width="58" height="58" rx="18" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <rect x="11" y="11" width="50" height="50" rx="14" fill="#F9E1EB" />
          {/* Lanyard strap */}
          <path
            d="M28 11L36 22L44 11"
            stroke="#393444"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Card body */}
          <rect
            x="19"
            y="22"
            width="34"
            height="30"
            rx="6"
            fill="#FFF9EF"
            stroke="#393444"
            strokeWidth="2.1"
          />
          <rect x="33" y="20" width="6" height="4" rx="1.5" fill="#E9DDFB" stroke="#393444" strokeWidth="1.5" />
          {/* Avatar + lines */}
          <circle cx="27.5" cy="35" r="4" fill="#FFE3D5" stroke="#393444" strokeWidth="1.6" />
          <path d="M23 45C23.8 41.8 31.2 41.8 32 45" stroke="#393444" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <line x1="36" y1="33" x2="47" y2="33" stroke="#393444" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="38.5" x2="45" y2="38.5" stroke="#6E677B" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="44" x2="48" y2="44" stroke="#6E677B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'keys':
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          <circle cx="36" cy="36" r="32" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <circle cx="36" cy="36" r="28" fill="#FFE3D5" />
          {/* Key ring */}
          <circle cx="26" cy="27" r="7" fill="none" stroke="#393444" strokeWidth="2.2" />
          {/* Hostel tag */}
          <rect
            x="17"
            y="32"
            width="16"
            height="20"
            rx="5"
            transform="rotate(-10 25 42)"
            fill="#FFF9EF"
            stroke="#393444"
            strokeWidth="2"
          />
          <circle cx="25" cy="36" r="1.4" fill="#393444" />
          <line x1="21.5" y1="42.5" x2="29.5" y2="41.2" stroke="#8A2346" strokeWidth="2" strokeLinecap="round" />
          {/* Brass key */}
          <circle cx="43" cy="27" r="6.5" fill="#F8D07A" stroke="#393444" strokeWidth="2" />
          <circle cx="43" cy="27" r="2" fill="#FFF9EF" stroke="#393444" strokeWidth="1.4" />
          <path
            d="M43 33.5V52M43 44H49M43 49H47.5"
            stroke="#393444"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'bottle':
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          <rect x="7" y="7" width="58" height="58" rx="22" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <rect x="11" y="11" width="50" height="50" rx="18" fill="#DDF3E4" />
          {/* Cap */}
          <rect x="30" y="16" width="12" height="6" rx="2.5" fill="#393444" />
          <path d="M32 16C32 13.8 40 13.8 40 16" stroke="#393444" strokeWidth="1.8" fill="none" />
          {/* Bottle body */}
          <rect
            x="26"
            y="22"
            width="20"
            height="34"
            rx="7"
            fill="#FFF9EF"
            stroke="#393444"
            strokeWidth="2.1"
          />
          {/* Cute pastel band & smile */}
          <rect x="27.2" y="32" width="17.6" height="12" fill="#E9DDFB" />
          <circle cx="33" cy="37" r="1.2" fill="#393444" />
          <circle cx="39" cy="37" r="1.2" fill="#393444" />
          <path d="M34 40.2C35 41.3 37 41.3 38 40.2" stroke="#393444" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'earbuds':
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          <circle cx="36" cy="36" r="32" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <circle cx="36" cy="36" r="28" fill="#E9DDFB" />
          {/* Charging pod */}
          <rect
            x="21"
            y="26"
            width="30"
            height="26"
            rx="10"
            fill="#FFF9EF"
            stroke="#393444"
            strokeWidth="2.1"
          />
          <path
            d="M21 35H51"
            stroke="#393444"
            strokeWidth="1.8"
          />
          {/* Earbuds */}
          <circle cx="30" cy="24" r="4.5" fill="#F9E1EB" stroke="#393444" strokeWidth="1.9" />
          <line x1="30" y1="28.5" x2="30" y2="34" stroke="#393444" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="42" cy="24" r="4.5" fill="#DDF3E4" stroke="#393444" strokeWidth="1.9" />
          <line x1="42" y1="28.5" x2="42" y2="34" stroke="#393444" strokeWidth="2.1" strokeLinecap="round" />
          {/* Smile on case */}
          <circle cx="32.5" cy="41.5" r="1.2" fill="#393444" />
          <circle cx="39.5" cy="41.5" r="1.2" fill="#393444" />
          <path d="M34 44.5C35 45.6 37 45.6 38 44.5" stroke="#393444" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 72 72" className="w-13 h-13 sm:w-14 sm:h-14" aria-hidden="true">
          <rect x="7" y="7" width="58" height="58" rx="18" fill="#FFFDF9" stroke="#393444" strokeWidth="1.4" strokeOpacity="0.16" />
          <rect x="11" y="11" width="50" height="50" rx="14" fill="#DDF3E4" />
          <path
            d="M36 16L50 22V34.5C50 43.2 44 50.6 36 53.5C28 50.6 22 43.2 22 34.5V22L36 16Z"
            fill="#FFF9EF"
            stroke="#1F5E38"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M29.5 35.5L34 40L43 30.5"
            stroke="#1F5E38"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

interface LoginStickerBoardProps {
  activeRole: UserRole;
  language: LanguageCode;
}

export function LoginStickerBoard({ activeRole, language }: LoginStickerBoardProps) {
  const defaultId = activeRole === 'authority' ? 'verified' : 'finder';
  const [selectedId, setSelectedId] = useState<string>(defaultId);

  useEffect(() => {
    setSelectedId(activeRole === 'authority' ? 'verified' : 'finder');
  }, [activeRole]);

  const activeSticker =
    STICKER_ITEMS.find((s) => s.id === selectedId) || STICKER_ITEMS[0];

  return (
    <div className="mt-6 rounded-2xl p-4 bg-white/70 dark:bg-[#221E2E]/85 border border-[#393444]/10 dark:border-[#F4EFE6]/12">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
          {language === 'hi' ? 'कैंपस स्टिकर बोर्ड (टैप करें)' : 'Campus Lost & Found Stickers'}
        </span>
        <span className="text-[11px] font-medium text-[#6E677B] dark:text-[#B6AFC2]">
          {language === 'hi' ? activeSticker.labelHi : activeSticker.label}
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 py-1">
        {STICKER_ITEMS.map((item) => {
          const isSelected = item.id === activeSticker.id;
          const style = {
            '--sticker-tilt': item.tilt,
            animationDelay: item.delay,
          } as CSSProperties;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-pressed={isSelected}
              aria-label={language === 'hi' ? item.labelHi : item.label}
              title={language === 'hi' ? item.labelHi : item.label}
              style={style}
              className={`group flex flex-col items-center justify-center p-1 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#393444]/40 ${
                item.variant === 'float' ? 'sticker-float' : 'sticker-sway'
              } ${isSelected ? 'sticker-active' : ''}`}
            >
              <StickerGraphic id={item.id} />
            </button>
          );
        })}
      </div>

      <p
        key={activeSticker.id}
        className="sticker-caption-pop mt-2.5 text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85 leading-relaxed bg-[#FFF9EF]/90 dark:bg-[#191622]/85 rounded-xl px-3 py-2 border border-[#393444]/10 dark:border-[#F4EFE6]/10"
      >
        <strong className="font-semibold text-[#393444] dark:text-[#F4EFE6]">
          {language === 'hi' ? activeSticker.labelHi : activeSticker.label}:
        </strong>{' '}
        {language === 'hi' ? activeSticker.captionHi : activeSticker.caption}
      </p>
    </div>
  );
}

/**
 * Subtle floating decorative die-cut stickers tucked cleanly into wide desktop corners
 * outside the form grid (pointer-events-none, aria-hidden).
 */
export function LoginCornerStickers() {
  return (
    <>
      {/* Top-left floating campus notebook sticker */}
      <div
        aria-hidden="true"
        style={{ '--sticker-tilt': '-9deg', animationDelay: '0.2s' } as CSSProperties}
        className="hidden 2xl:block pointer-events-none select-none fixed top-14 left-8 z-0 opacity-90 sticker-float"
      >
        <svg width="78" height="78" viewBox="0 0 78 78">
          <rect x="6" y="6" width="66" height="66" rx="20" fill="#FFFDF9" stroke="#393444" strokeWidth="1.5" strokeOpacity="0.16" />
          <rect x="11" y="11" width="56" height="56" rx="16" fill="#FFE3D5" />
          <rect x="23" y="20" width="32" height="38" rx="6" fill="#FFF9EF" stroke="#393444" strokeWidth="2.1" />
          <line x1="29" y1="20" x2="29" y2="58" stroke="#F9E1EB" strokeWidth="3.5" />
          <line x1="34" y1="31" x2="49" y2="31" stroke="#393444" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="38" x2="47" y2="38" stroke="#6E677B" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="45" x2="44" y2="45" stroke="#6E677B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Bottom-right floating compass / backpack sticker */}
      <div
        aria-hidden="true"
        style={{ '--sticker-tilt': '8deg', animationDelay: '0.9s' } as CSSProperties}
        className="hidden 2xl:block pointer-events-none select-none fixed bottom-16 right-8 z-0 opacity-90 sticker-sway"
      >
        <svg width="82" height="82" viewBox="0 0 82 82">
          <circle cx="41" cy="41" r="35" fill="#FFFDF9" stroke="#393444" strokeWidth="1.5" strokeOpacity="0.16" />
          <circle cx="41" cy="41" r="30" fill="#DDF3E4" />
          <path
            d="M27 36C27 28 33 23 41 23C49 23 55 28 55 36V53C55 55.2 53.2 57 51 57H31C28.8 57 27 55.2 27 53V36Z"
            fill="#E9DDFB"
            stroke="#393444"
            strokeWidth="2.1"
          />
          <path d="M35 23V20C35 18.3 37.5 17 41 17C44.5 17 47 18.3 47 20V23" stroke="#393444" strokeWidth="2" fill="none" />
          <rect x="31" y="39" width="20" height="12" rx="4" fill="#FFF9EF" stroke="#393444" strokeWidth="1.8" />
          <circle cx="37" cy="33" r="1.4" fill="#393444" />
          <circle cx="45" cy="33" r="1.4" fill="#393444" />
          <path d="M39 35.5C40 36.6 42 36.6 43 35.5" stroke="#393444" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    </>
  );
}
