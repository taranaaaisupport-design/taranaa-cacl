/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect, useCallback } from 'react';
import { Calculator, ArrowLeftRight } from 'lucide-react';
import { Header } from './components/Header';
import { CalculatorPanel } from './components/CalculatorPanel';
import { CurrencyPanel } from './components/CurrencyPanel';
import { HistoryDrawer, type HistoryEntry } from './components/HistoryDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DICTIONARY, type Language } from './utils/i18n';
import { formatDisplayNumber, type AngleMode } from './utils/mathEngine';
import {
  DEFAULT_BASE_CURRENCY,
  DEFAULT_TARGET_CURRENCY,
  DEFAULT_PINNED_CURRENCIES,
  FALLBACK_RATES_USD,
  getCachedRates,
  fetchLiveExchangeRates,
  type ExchangeRateState,
} from './utils/currencyData';

const KEYS = {
  theme: 'prismcalc_theme',
  lang: 'prismcalc_lang',
  sound: 'prismcalc_sound',
  angle: 'prismcalc_angle_v1',
  ans: 'prismcalc_ans_v1',
  history: 'prismcalc_history_v1',
  fromCurr: 'prismcalc_from_currency_v1',
  toCurr: 'prismcalc_to_currency_v1',
  pinned: 'prismcalc_pinned_currencies_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEYS.theme) !== 'light';
    } catch {
      return true;
    }
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(KEYS.lang) === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEYS.sound) !== 'false';
    } catch {
      return true;
    }
  });

  const [mobileView, setMobileView] = useState<'calc' | 'currency'>('calc');

  // Calculator State
  const [expression, setExpression] = useState<string>('');
  const [angleMode, setAngleMode] = useState<AngleMode>(() =>
    readStorage<AngleMode>(KEYS.angle, 'DEG')
  );
  const [ans, setAns] = useState<number>(() => readStorage<number>(KEYS.ans, 0));
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    readStorage<HistoryEntry[]>(KEYS.history, [])
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Currency State
  const [amountStr, setAmountStr] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<string>(() =>
    readStorage<string>(KEYS.fromCurr, DEFAULT_BASE_CURRENCY)
  );
  const [toCurrency, setToCurrency] = useState<string>(() =>
    readStorage<string>(KEYS.toCurr, DEFAULT_TARGET_CURRENCY)
  );
  const [pinnedCurrencies, setPinnedCurrencies] = useState<string[]>(() =>
    readStorage<string[]>(KEYS.pinned, DEFAULT_PINNED_CURRENCIES)
  );
  const [rateState, setRateState] = useState<ExchangeRateState>(() => {
    const cached = getCachedRates();
    if (cached) return cached;
    return {
      base: 'USD',
      rates: { ...FALLBACK_RATES_USD },
      updatedAt: Date.now(),
      source: 'fallback',
    };
  });
  const [isRefreshingRates, setIsRefreshingRates] = useState(false);

  // Sync theme class on <html> and PWA theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#070B10' : '#F8FAFC');
    }
    try {
      localStorage.setItem(KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  // Persist preferences & state
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.lang, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.sound, String(soundEnabled));
    } catch {
      // Ignore
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.angle, JSON.stringify(angleMode));
    } catch {
      // Ignore
    }
  }, [angleMode]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ans, JSON.stringify(ans));
    } catch {
      // Ignore
    }
  }, [ans]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.fromCurr, JSON.stringify(fromCurrency));
    } catch {
      // Ignore
    }
  }, [fromCurrency]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.toCurr, JSON.stringify(toCurrency));
    } catch {
      // Ignore
    }
  }, [toCurrency]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.pinned, JSON.stringify(pinnedCurrencies));
    } catch {
      // Ignore
    }
  }, [pinnedCurrencies]);

  const refreshRates = useCallback(async () => {
    setIsRefreshingRates(true);
    const next = await fetchLiveExchangeRates();
    setRateState(next);
    setIsRefreshingRates(false);
  }, []);

  useEffect(() => {
    void refreshRates();
  }, [refreshRates]);

  const t = DICTIONARY[lang];

  const handleCommitResult = (entry: HistoryEntry, numericVal: number) => {
    setAns(numericVal);
    setHistory((prev) => [entry, ...prev].slice(0, 100));
  };

  const handleSendToCurrency = (val: number) => {
    const clean = Math.abs(val);
    setAmountStr(formatDisplayNumber(clean));
    setMobileView('currency');
  };

  const handleSendToCalculator = (val: number) => {
    setExpression(formatDisplayNumber(val));
    setMobileView('calc');
  };

  const handlePinCurrency = (code: string) => {
    if (!code) return;
    setPinnedCurrencies((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleUnpinCurrency = (code: string) => {
    setPinnedCurrencies((prev) => prev.filter((c) => c !== code));
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-slate-50 dark:bg-[#070B10] text-slate-900 dark:text-slate-100">
      {/* Subtle architectural ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-emerald-500/8 dark:bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/5 w-[440px] h-[440px] rounded-full bg-cyan-500/6 dark:bg-cyan-500/8 blur-3xl" />
      </div>

      <Header
        t={t}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
      />

      <main className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-7">
        {/* Mobile/Tablet Workspace Switcher */}
        <nav
          aria-label="Workspace view"
          className="grid grid-cols-2 lg:hidden gap-1.5 p-1 mb-4 rounded-xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            onClick={() => setMobileView('calc')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
              mobileView === 'calc'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>{t.calcTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('currency')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
              mobileView === 'currency'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{t.currencyTab}</span>
          </button>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] xl:grid-cols-[470px_1fr] gap-5 lg:gap-6 items-start">
          {/* Left / Calculator Column */}
          <div className={mobileView === 'calc' ? 'block' : 'hidden lg:block'}>
            <CalculatorPanel
              t={t}
              expression={expression}
              onChangeExpression={setExpression}
              angleMode={angleMode}
              onChangeAngleMode={setAngleMode}
              ans={ans}
              onCommitResult={handleCommitResult}
              historyCount={history.length}
              onOpenHistory={() => setIsHistoryOpen(true)}
              onSendToCurrency={handleSendToCurrency}
              soundEnabled={soundEnabled}
            />
          </div>

          {/* Right / Currency Workstation Column */}
          <div className={mobileView === 'currency' ? 'block' : 'hidden lg:block'}>
            <CurrencyPanel
              t={t}
              lang={lang}
              amountStr={amountStr}
              onChangeAmountStr={setAmountStr}
              fromCurrency={fromCurrency}
              onChangeFromCurrency={setFromCurrency}
              toCurrency={toCurrency}
              onChangeToCurrency={setToCurrency}
              pinnedCurrencies={pinnedCurrencies}
              onPinCurrency={handlePinCurrency}
              onUnpinCurrency={handleUnpinCurrency}
              rateState={rateState}
              isRefreshing={isRefreshingRates}
              onRefreshRates={() => void refreshRates()}
              onSendToCalculator={handleSendToCalculator}
              soundEnabled={soundEnabled}
            />
          </div>
        </div>
      </main>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        entries={history}
        onReuseExpression={(expr) => setExpression(expr)}
        onReuseResult={(res) => setExpression(res)}
        onClearHistory={() => setHistory([])}
        t={t}
      />

      <OfflineIndicator t={t} />
    </div>
  );
}
