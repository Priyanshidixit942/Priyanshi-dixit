import { useState } from 'react';
import {
  Backpack,
  BookOpen,
  CupSoda,
  Dumbbell,
  FileText,
  Glasses,
  IdCard,
  KeyRound,
  Laptop,
  Package,
  PenTool,
  Shirt,
} from 'lucide-react';
import type { ItemCategory } from '../types';

interface ItemImageProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  title: string;
  className?: string;
}

const CATEGORY_VISUALS: Record<
  ItemCategory,
  { bgClass: string; Icon: typeof PenTool }
> = {
  Stationery: {
    bgClass:
      'from-[#E9DDFB] to-[#FFF9EF] dark:from-[#2B2440] dark:to-[#1E1B28]',
    Icon: PenTool,
  },
  Electronics: {
    bgClass:
      'from-[#DDF3E4] to-[#E9DDFB] dark:from-[#1B3227] dark:to-[#2B2440]',
    Icon: Laptop,
  },
  'ID Cards': {
    bgClass:
      'from-[#F9E1EB] to-[#FFE3D5] dark:from-[#3A2230] dark:to-[#3B2620]',
    Icon: IdCard,
  },
  'Books and Notes': {
    bgClass:
      'from-[#DDF3E4] to-[#FFF9EF] dark:from-[#1B3227] dark:to-[#1E1B28]',
    Icon: BookOpen,
  },
  Keys: {
    bgClass:
      'from-[#FFE3D5] to-[#FFF9EF] dark:from-[#3B2620] dark:to-[#1E1B28]',
    Icon: KeyRound,
  },
  'Bags and Backpacks': {
    bgClass:
      'from-[#E9DDFB] to-[#FFE3D5] dark:from-[#2B2440] dark:to-[#3B2620]',
    Icon: Backpack,
  },
  'Water Bottles': {
    bgClass:
      'from-[#DDF3E4] to-[#FFE3D5] dark:from-[#1B3227] dark:to-[#3B2620]',
    Icon: CupSoda,
  },
  Clothing: {
    bgClass:
      'from-[#F9E1EB] to-[#FFF9EF] dark:from-[#3A2230] dark:to-[#1E1B28]',
    Icon: Shirt,
  },
  Accessories: {
    bgClass:
      'from-[#E9DDFB] to-[#DDF3E4] dark:from-[#2B2440] dark:to-[#1B3227]',
    Icon: Glasses,
  },
  Documents: {
    bgClass:
      'from-[#FFE3D5] to-[#E9DDFB] dark:from-[#3B2620] dark:to-[#2B2440]',
    Icon: FileText,
  },
  'Sports Equipment': {
    bgClass:
      'from-[#DDF3E4] to-[#F9E1EB] dark:from-[#1B3227] dark:to-[#3A2230]',
    Icon: Dumbbell,
  },
  Other: {
    bgClass:
      'from-[#E9DDFB] to-[#F9E1EB] dark:from-[#2B2440] dark:to-[#3A2230]',
    Icon: Package,
  },
};

export function ItemImage({
  src,
  alt,
  category,
  title,
  className = 'w-full h-48 object-cover',
}: ItemImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  const visual = CATEGORY_VISUALS[category] || CATEGORY_VISUALS.Other;
  const Icon = visual.Icon;

  return (
    <div
      role="img"
      aria-label={`${title} (${category} placeholder)`}
      className={`${className} bg-gradient-to-br ${visual.bgClass} flex flex-col items-center justify-center p-4 text-center select-none`}
    >
      <div className="w-12 h-12 rounded-2xl bg-white/85 dark:bg-[#1E1B28]/85 border border-[#393444]/10 dark:border-[#F4EFE6]/15 flex items-center justify-center mb-2">
        <Icon
          className="w-6 h-6 text-[#393444] dark:text-[#F4EFE6]"
          aria-hidden="true"
        />
      </div>
      <span className="text-xs font-medium text-[#393444]/85 dark:text-[#F4EFE6]/85 line-clamp-1 max-w-[90%]">
        {category}
      </span>
    </div>
  );
}
