import React, { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  RefreshCw,
  WifiOff,
  X,
  Calculator,
  Plus,
} from 'lucide-react';
import {
  CURRENCY_MAP,
  convertCurrency,
  formatCurrencyAmount,
  type ExchangeRateState,
} from '../utils/currencyData';
import type { Language, Translations } from '../utils/i18n';
import { CurrencySearchSelect } from './CurrencySearchSelect';
import { triggerTactileFeedback } from '../utils/feedback';

interface CurrencyPanelProps {
  t: Translations;
  lang: Language;
  amountStr: string;
  onChangeAmountStr: (val: string) => void;
  fromCurrency: string;
  onChangeFromCurrency: (code: string) => void;
  toCurrency: string;
  onChangeToCurrency: (code: string) => void;
  pinnedCurrencies: string[];
  onPinCurrency: (code: string) => void;
  onUnpinCurrency: (code: string) => void;
  rateState: ExchangeRateState;
  isRefreshing: boolean;
  onRefreshRates: () => void;
  onSendToCalculator: (value: number) => void;
  soundEnabled: boolean;
}

export const CurrencyPanel: React.FC<CurrencyPanelProps> = ({
  t,
  lang,
  amountStr,
  onChangeAmountStr,
  fromCurrency,
  onChangeFromCurrency,
  toCurrency,
  onChangeToCurrency,
  pinnedCurrencies,
  onPinCurrency,
  onUnpinCurrency,
  rateState,
  isRefreshing,
  onRefreshRates,
  onSendToCalculator,
  soundEnabled,
}) => {
  const [swapping, setSwapping] = useState(false);

  const numericAmount = useMemo(() => {
    const parsed = Number(amountStr);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [amountStr]);

  const convertedValue = useMemo(() => {
    return convertCurrency(numericAmount, fromCurrency, toCurrency, rateState.rates);
  }, [numericAmount, fromCurrency, toCurrency, rateState.rates]);

  const unitRate = useMemo(() => {
    return convertCurrency(1, fromCurrency, toCurrency, rateState.rates);
  }, [fromCurrency, toCurrency, rateState.rates]);

  const fromInfo = CURRENCY_MAP[fromCurrency];
  const toInfo = CURRENCY_MAP[toCurrency];

  const handleSwap = () => {
    triggerTactileFeedback(soundEnabled, 'tap');
    setSwapping(true);
    const prevFrom = fromCurrency;
    onChangeFromCurrency(toCurrency);
    onChangeToCurrency(prevFrom);
    setTimeout(() => setSwapping(false), 200);
  };

  const formattedUpdatedTime = useMemo(() => {
    try {
      return new Date(rateState.updatedAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return new Date(rateState.updatedAt).toLocaleTimeString();
    }
  }, [rateState.updatedAt, lang]);

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Currency Converter Card */}
      <section
        aria-label={t.currencyConverter}
        className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0B1119]/85 backdrop-blur-xl p-4 sm:p-5 flex flex-col gap-4 shadow-sm"
      >
        {/* Header & Rate Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.currencyConverter}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {rateState.source === 'live' ? t.liveRates : t.cachedRates} · {t.lastUpdated}{' '}
              {formattedUpdatedTime}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerTactileFeedback(soundEnabled, 'tap');
              onRefreshRates();
            }}
            disabled={isRefreshing}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 hover:border-emerald-500/40 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-500' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshing ? t.refreshing : t.refreshRates}</span>
          </button>
        </div>

        {/* Offline Fallback Banner */}
        {rateState.source === 'fallback' && (
          <div
            role="status"
            data-testid="offline-fallback-banner"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300"
          >
            <WifiOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.offlineFallbackBanner}</span>
          </div>
        )}

        {/* Amount Input */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="currency-amount-input"
            className="text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            {t.amount}
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 font-mono text-lg font-semibold text-slate-400 dark:text-slate-500 select-none">
              {fromInfo?.symbol ?? '$'}
            </span>
            <input
              id="currency-amount-input"
              data-testid="currency-amount-input"
              type="number"
              min="0"
              step="any"
              value={amountStr}
              onChange={(e) => onChangeAmountStr(e.target.value)}
              className="w-full h-13 pl-11 pr-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070B10] font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
            />
            <span className="absolute right-3.5 font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
              {fromCurrency}
            </span>
          </div>
        </div>

        {/* From / Swap / To Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.from}
            </span>
            <CurrencySearchSelect
              value={fromCurrency}
              onChange={(code) => {
                triggerTactileFeedback(soundEnabled, 'tap');
                onChangeFromCurrency(code);
              }}
              lang={lang}
              searchPlaceholder={t.searchCurrency}
              ariaLabel={`${t.from}: ${fromCurrency}`}
            />
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.swapCurrencies}
              title={t.swapCurrencies}
              className="h-12 w-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <ArrowLeftRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  swapping ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.to}
            </span>
            <CurrencySearchSelect
              value={toCurrency}
              onChange={(code) => {
                triggerTactileFeedback(soundEnabled, 'tap');
                onChangeToCurrency(code);
              }}
              lang={lang}
              searchPlaceholder={t.searchCurrency}
              ariaLabel={`${t.to}: ${toCurrency}`}
            />
          </div>
        </div>

        {/* Conversion Result Box */}
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/6 dark:bg-emerald-500/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums mb-1">
              1 {fromCurrency} = {formatCurrencyAmount(unitRate, toCurrency)} {toCurrency}
            </div>
            <div
              data-testid="currency-converted-output"
              dir="ltr"
              className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-emerald-400 tabular-nums truncate flex items-baseline gap-1.5"
            >
              <span className="shrink-0">{toInfo?.symbol ?? ''}</span>
              <span>{formatCurrencyAmount(convertedValue, toCurrency)}</span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {toCurrency}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerTactileFeedback(soundEnabled, 'tap');
              onSendToCalculator(convertedValue);
            }}
            className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.sendToCalc}</span>
          </button>
        </div>
      </section>

      {/* Multi-Currency Compare Board */}
      <section
        aria-label={t.multiCompareTitle}
        className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0B1119]/85 backdrop-blur-xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              {t.multiCompareTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {formatCurrencyAmount(numericAmount, fromCurrency)} {fromCurrency} ·{' '}
              {t.multiCompareSubtitle}
            </p>
          </div>

          <CurrencySearchSelect
            value=""
            onChange={(code) => {
              triggerTactileFeedback(soundEnabled, 'tap');
              onPinCurrency(code);
            }}
            lang={lang}
            searchPlaceholder={t.searchCurrency}
            ariaLabel={t.pinCurrency}
            excludeCodes={pinnedCurrencies}
            compactTrigger
            triggerLabel={`+ ${t.pinCurrency}`}
          />
        </div>

        {pinnedCurrencies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-8 px-4 text-center">
            <Plus className="w-5 h-5 text-slate-400 mx-auto mb-2" aria-hidden="true" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.noPinnedCurrencies}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.addFromList}
            </p>
          </div>
        ) : (
          <div
            data-testid="multi-compare-grid"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5"
          >
            {pinnedCurrencies.map((code) => {
              const info = CURRENCY_MAP[code];
              const val = convertCurrency(numericAmount, fromCurrency, code, rateState.rates);
              const perUnit = convertCurrency(1, fromCurrency, code, rateState.rates);

              return (
                <div
                  key={code}
                  className="group rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-slate-50/75 dark:bg-[#0E1520]/90 p-3 flex flex-col justify-between gap-2 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {info?.flag ?? '🌐'}
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {code}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {lang === 'bn' ? info?.nameBn : info?.name ?? code}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        triggerTactileFeedback(soundEnabled, 'tap');
                        onUnpinCurrency(code);
                      }}
                      aria-label={`${t.unpin} ${code}`}
                      title={`${t.unpin} ${code}`}
                      className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 pt-1">
                    <div
                      dir="ltr"
                      className="font-mono text-base font-bold text-slate-900 dark:text-emerald-400 tabular-nums truncate inline-flex items-baseline gap-1"
                    >
                      <span className="shrink-0">{info?.symbol ?? ''}</span>
                      <span>{formatCurrencyAmount(val, code)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerTactileFeedback(soundEnabled, 'tap');
                        onSendToCalculator(val);
                      }}
                      aria-label={`${t.sendToCalc} (${code})`}
                      className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      → {t.calcTab}
                    </button>
                  </div>

                  <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                    1 {fromCurrency} = {formatCurrencyAmount(perUnit, code)} {code}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
