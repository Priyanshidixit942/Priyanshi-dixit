import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Edit3, Search, X } from 'lucide-react';
import { OTHER_OPTION } from '../data/indiaLocations';

export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  id: string;
  label: string;
  value: string;
  options: SearchableOption[];
  placeholder?: string;
  disabled?: boolean;
  includeOther?: boolean;
  manualValue?: string;
  onManualValueChange?: (val: string) => void;
  manualPlaceholder?: string;
  onChange: (value: string) => void;
  loading?: boolean;
}

export function SearchableSelect({
  id,
  label,
  value,
  options,
  placeholder = 'Select an option',
  disabled = false,
  includeOther = true,
  manualValue = '',
  onManualValueChange,
  manualPlaceholder = 'Type name manually...',
  onChange,
  loading = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? options.filter(
          (opt) =>
            opt.label.toLowerCase().includes(q) ||
            (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
        )
      : options;

    if (includeOther) {
      const hasOtherAlready = list.some((opt) => opt.value === OTHER_OPTION);
      if (!hasOtherAlready) {
        return [
          ...list,
          {
            value: OTHER_OPTION,
            label: OTHER_OPTION,
            sublabel: 'Enter manually if missing',
          },
        ];
      }
    }
    return list;
  }, [options, query, includeOther]);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const displayLabel =
    value === OTHER_OPTION
      ? OTHER_OPTION
      : selectedOption?.label || value || placeholder;

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled || loading}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-left flex items-center justify-between gap-2 disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#393444]/30 dark:focus:ring-[#E9DDFB]/40 cursor-pointer"
      >
        <span
          className={`truncate ${
            value
              ? 'text-[#393444] dark:text-[#F4EFE6] font-medium'
              : 'text-[#6E677B] dark:text-[#B6AFC2]'
          }`}
        >
          {loading ? 'Loading locations...' : displayLabel}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#6E677B] dark:text-[#B6AFC2] shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-2xl bg-white dark:bg-[#211E2B] border border-[#393444]/15 dark:border-[#F4EFE6]/15 pastel-soft-shadow overflow-hidden"
        >
          {/* Search input inside dropdown */}
          <div className="p-2 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 bg-[#FFF9EF] dark:bg-[#1A1723]">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6E677B] dark:text-[#B6AFC2] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-white dark:bg-[#2B2738] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/70 dark:placeholder:text-[#B6AFC2]/70 focus:outline-none focus:ring-2 focus:ring-[#393444]/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E677B] hover:text-[#393444] dark:text-[#B6AFC2] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-3 text-xs text-[#6E677B] dark:text-[#B6AFC2] text-center">
                No matching entries
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                const isOther = opt.value === OTHER_OPTION;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9DDFB]/70 dark:bg-[#3A3154] text-[#393444] dark:text-[#F4EFE6] font-semibold'
                        : isOther
                        ? 'bg-[#FFF9EF]/80 dark:bg-[#272235] text-[#393444] dark:text-[#E9DDFB] hover:bg-[#E9DDFB]/40 dark:hover:bg-[#342C4A] border-t border-[#393444]/10 dark:border-[#F4EFE6]/10'
                        : 'text-[#393444] dark:text-[#F4EFE6] hover:bg-[#FFF9EF] dark:hover:bg-[#2D283B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{opt.label}</p>
                      {opt.sublabel && (
                        <p className="text-[10px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
                          {opt.sublabel}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        className="w-3.5 h-3.5 text-[#1F5E38] dark:text-[#A7E6BE] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Inline manual input if "Other / Not Listed" is chosen */}
      {value === OTHER_OPTION && onManualValueChange && (
        <div className="mt-2 relative">
          <Edit3
            className="w-3.5 h-3.5 text-[#6E677B] dark:text-[#B6AFC2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={manualValue}
            onChange={(e) => onManualValueChange(e.target.value)}
            placeholder={manualPlaceholder}
            aria-label={`Manual ${label}`}
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#252132] border border-[#393444]/20 dark:border-[#F4EFE6]/20 text-xs text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/70 dark:placeholder:text-[#B6AFC2]/70 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
          />
        </div>
      )}
    </div>
  );
}
