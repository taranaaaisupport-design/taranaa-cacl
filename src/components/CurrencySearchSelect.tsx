import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP, type CurrencyInfo } from '../utils/currencyData';
import type { Language } from '../utils/i18n';

interface CurrencySearchSelectProps {
  value: string;
  onChange: (code: string) => void;
  lang: Language;
  searchPlaceholder: string;
  ariaLabel: string;
  excludeCodes?: string[];
  compactTrigger?: boolean;
  triggerLabel?: string;
}

export const CurrencySearchSelect: React.FC<CurrencySearchSelectProps> = ({
  value,
  onChange,
  lang,
  searchPlaceholder,
  ariaLabel,
  excludeCodes = [],
  compactTrigger = false,
  triggerLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected: CurrencyInfo | undefined = CURRENCY_MAP[value];

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const excludeSet = new Set(excludeCodes);
    const q = query.trim().toLowerCase();
    return CURRENCIES.filter((c) => {
      if (excludeSet.has(c.code)) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.nameBn.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
      );
    });
  }, [query, excludeCodes]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
        }}
        aria-label={ariaLabel}
        aria-expanded={open}
        className={
          compactTrigger
            ? 'h-9 px-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'
            : 'w-full h-12 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D141D] hover:border-emerald-500/40 text-left flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'
        }
      >
        {compactTrigger ? (
          <>
            <span>{triggerLabel}</span>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-lg leading-none shrink-0" aria-hidden="true">
                {selected?.flag ?? '🌐'}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                    {selected?.code ?? value}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {selected?.symbol}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {lang === 'bn' ? selected?.nameBn : selected?.name}
                </div>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </>
        )}
      </button>

      {open && (
        <div
          className={`absolute z-40 mt-1.5 w-72 sm:w-80 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0E1520] shadow-xl overflow-hidden ${
            compactTrigger ? 'right-0' : 'left-0'
          }`}
        >
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-slate-50 dark:bg-slate-900/60">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none py-1"
            />
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching currencies
              </div>
            ) : (
              filtered.map((c) => {
                const isSelected = !compactTrigger && c.code === value;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      onChange(c.code);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors hover:bg-emerald-500/8 dark:hover:bg-emerald-500/12 ${
                      isSelected ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {c.flag}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                            {c.code}
                          </span>
                          <span className="font-mono text-xs text-slate-400">{c.symbol}</span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                          {lang === 'bn' ? c.nameBn : c.name}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
