import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  History,
  Delete,
  Copy,
  Check,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  evaluateExpression,
  formatDisplayNumber,
  type AngleMode,
} from '../utils/mathEngine';
import type { Translations } from '../utils/i18n';
import type { HistoryEntry } from './HistoryDrawer';
import { triggerTactileFeedback } from '../utils/feedback';

interface CalculatorPanelProps {
  t: Translations;
  expression: string;
  onChangeExpression: (expr: string) => void;
  angleMode: AngleMode;
  onChangeAngleMode: (mode: AngleMode) => void;
  ans: number;
  onCommitResult: (entry: HistoryEntry, numericVal: number) => void;
  historyCount: number;
  onOpenHistory: () => void;
  onSendToCurrency: (value: number) => void;
  soundEnabled: boolean;
}

const MEMORY_STORAGE_KEY = 'prismcalc_memory_v1';

export const CalculatorPanel: React.FC<CalculatorPanelProps> = ({
  t,
  expression,
  onChangeExpression,
  angleMode,
  onChangeAngleMode,
  ans,
  onCommitResult,
  historyCount,
  onOpenHistory,
  onSendToCurrency,
  soundEnabled,
}) => {
  const [isSecond, setIsSecond] = useState(false);
  const [isHyp, setIsHyp] = useState(false);
  const [memory, setMemory] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(MEMORY_STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [committedError, setCommittedError] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, String(memory));
    } catch {
      // Ignore storage errors
    }
  }, [memory]);

  // Live preview as user types
  const preview = useMemo(() => {
    return evaluateExpression(expression, { angleMode, ans, isPreview: true });
  }, [expression, angleMode, ans]);

  // Clear explicit error whenever expression changes
  useEffect(() => {
    setCommittedError(null);
  }, [expression, angleMode]);

  const insertToken = (token: string, opts?: { replaceOnFresh?: boolean }) => {
    triggerTactileFeedback(soundEnabled, 'tap');
    const isOperatorOnly = /^[+\-*/^×÷−!²³]$/.test(token) || token.trim() === 'mod';

    if (justEvaluated && !isOperatorOnly && opts?.replaceOnFresh !== false) {
      onChangeExpression(token);
      setJustEvaluated(false);
      return;
    }

    setJustEvaluated(false);
    const input = inputRef.current;
    if (input && document.activeElement === input) {
      const start = input.selectionStart ?? expression.length;
      const end = input.selectionEnd ?? expression.length;
      const next = expression.slice(0, start) + token + expression.slice(end);
      onChangeExpression(next);
      requestAnimationFrame(() => {
        const pos = start + token.length;
        input.setSelectionRange(pos, pos);
      });
    } else {
      onChangeExpression(expression + token);
    }
  };

  const handleBackspace = () => {
    triggerTactileFeedback(soundEnabled, 'tap');
    setJustEvaluated(false);
    const input = inputRef.current;
    if (input && document.activeElement === input) {
      const start = input.selectionStart ?? expression.length;
      const end = input.selectionEnd ?? expression.length;
      if (start !== end) {
        const next = expression.slice(0, start) + expression.slice(end);
        onChangeExpression(next);
        requestAnimationFrame(() => input.setSelectionRange(start, start));
        return;
      }
      if (start > 0) {
        const next = expression.slice(0, start - 1) + expression.slice(end);
        onChangeExpression(next);
        requestAnimationFrame(() => input.setSelectionRange(start - 1, start - 1));
        return;
      }
    }
    onChangeExpression(expression.slice(0, -1));
  };

  const handleClear = () => {
    triggerTactileFeedback(soundEnabled, 'clear');
    onChangeExpression('');
    setCommittedError(null);
    setJustEvaluated(false);
  };

  const handleEvaluate = () => {
    if (!expression.trim()) return;
    const res = evaluateExpression(expression, { angleMode, ans, isPreview: false });
    if (!res.ok || res.value === null) {
      triggerTactileFeedback(soundEnabled, 'clear');
      const errCode = res.errorCode ?? 'UNKNOWN';
      setCommittedError(t.errors[errCode] ?? res.errorMessage ?? t.errors.UNKNOWN);
      return;
    }

    triggerTactileFeedback(soundEnabled, 'equals');
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: expression.trim(),
      result: res.formatted,
      angleMode,
      timestamp: Date.now(),
    };
    onCommitResult(entry, res.value);
    onChangeExpression(res.formatted);
    setJustEvaluated(true);
    setCommittedError(null);
  };

  const handleNegate = () => {
    triggerTactileFeedback(soundEnabled, 'tap');
    if (!expression.trim()) {
      onChangeExpression('-');
      return;
    }
    if (expression.startsWith('-(') && expression.endsWith(')')) {
      onChangeExpression(expression.slice(2, -1));
    } else if (/^-?\d+(\.\d+)?$/.test(expression.trim())) {
      onChangeExpression(
        expression.trim().startsWith('-')
          ? expression.trim().slice(1)
          : `-${expression.trim()}`
      );
    } else {
      onChangeExpression(`-(${expression})`);
    }
  };

  // Current active numeric value for Memory & Send-to-Currency
  const activeNumericValue: number | null = useMemo(() => {
    if (preview.ok && preview.value !== null) return preview.value;
    const direct = Number(expression.trim());
    if (expression.trim() && Number.isFinite(direct)) return direct;
    return null;
  }, [preview, expression]);

  const handleMemoryOp = (op: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => {
    triggerTactileFeedback(soundEnabled, 'tap');
    if (op === 'MC') {
      setMemory(0);
      return;
    }
    if (op === 'MR') {
      insertToken(formatDisplayNumber(memory));
      return;
    }
    const targetVal = activeNumericValue ?? ans;
    if (op === 'MS') setMemory(targetVal);
    if (op === 'M+') setMemory((m) => m + targetVal);
    if (op === 'M-') setMemory((m) => m - targetVal);
  };

  const handleCopy = async () => {
    const textToCopy = preview.ok && preview.formatted ? preview.formatted : expression.trim();
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  // Global physical keyboard listener when focus is not inside another input/select
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const isCalcInput = active === inputRef.current;
      const isOtherInput =
        active &&
        !isCalcInput &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT');

      if (isOtherInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Enter') {
        if (isCalcInput || !active || active.tagName === 'BODY' || active.tagName === 'BUTTON') {
          e.preventDefault();
          handleEvaluate();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
        return;
      }

      if (isCalcInput) return; // Native input handles typing directly

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }

      if (/^[0-9.+\-*/^()%!,]$/.test(e.key)) {
        e.preventDefault();
        const mapped = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key;
        insertToken(mapped);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Dynamic trig / log / scientific button definitions
  const trigSin = isHyp
    ? isSecond
      ? { label: 'asinh', token: 'asinh(', hint: 'sinh' }
      : { label: 'sinh', token: 'sinh(', hint: 'asinh' }
    : isSecond
    ? { label: 'asin', token: 'asin(', hint: 'sin' }
    : { label: 'sin', token: 'sin(', hint: 'sin⁻¹' };

  const trigCos = isHyp
    ? isSecond
      ? { label: 'acosh', token: 'acosh(', hint: 'cosh' }
      : { label: 'cosh', token: 'cosh(', hint: 'acosh' }
    : isSecond
    ? { label: 'acos', token: 'acos(', hint: 'cos' }
    : { label: 'cos', token: 'cos(', hint: 'cos⁻¹' };

  const trigTan = isHyp
    ? isSecond
      ? { label: 'atanh', token: 'atanh(', hint: 'tanh' }
      : { label: 'tanh', token: 'tanh(', hint: 'atanh' }
    : isSecond
    ? { label: 'atan', token: 'atan(', hint: 'tan' }
    : { label: 'tan', token: 'tan(', hint: 'tan⁻¹' };

  const inlineErrorMessage =
    committedError ||
    (!preview.ok && preview.errorCode && preview.errorCode !== 'INCOMPLETE'
      ? t.errors[preview.errorCode] ?? preview.errorMessage
      : null);

  const keyBase =
    'relative select-none rounded-xl font-medium transition-all duration-100 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 flex flex-col items-center justify-center min-h-[46px] sm:min-h-[48px]';
  const sciKeyClass = `${keyBase} bg-slate-100/90 dark:bg-[#111A24] hover:bg-slate-200/80 dark:hover:bg-[#182331] text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800/90 text-xs sm:text-[13px] font-mono`;
  const numKeyClass = `${keyBase} bg-white dark:bg-[#141E2B] hover:bg-slate-50 dark:hover:bg-[#1B2738] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 text-base sm:text-lg font-mono font-semibold shadow-2xs`;
  const opKeyClass = `${keyBase} bg-emerald-500/10 dark:bg-emerald-500/12 hover:bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-base sm:text-lg font-mono font-semibold`;

  return (
    <section
      aria-label={t.scientificCalculator}
      className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#0B1119]/85 backdrop-blur-xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
    >
      {/* Top Instrument Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          {(['DEG', 'RAD', 'GRAD'] as AngleMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                triggerTactileFeedback(soundEnabled, 'tap');
                onChangeAngleMode(mode);
              }}
              aria-pressed={angleMode === mode}
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 ${
                angleMode === mode
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {memory !== 0 && (
            <span
              data-testid="memory-indicator"
              className="text-xs font-mono text-amber-600 dark:text-amber-400 tabular-nums"
            >
              M = {formatDisplayNumber(memory)}
            </span>
          )}

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={t.history}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.history}</span>
            {historyCount > 0 && (
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                ({historyCount})
              </span>
            )}
          </button>

          <button
            type="button"
            disabled={activeNumericValue === null}
            onClick={() => {
              if (activeNumericValue !== null) {
                triggerTactileFeedback(soundEnabled, 'tap');
                onSendToCurrency(activeNumericValue);
              }
            }}
            className="h-8 px-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/18 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{t.sendToCurrency}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Precision Display Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070B10]/95 p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400 dark:text-slate-500">
          <span>
            {angleMode} · ANS = {formatDisplayNumber(ans)}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!expression.trim()}
            aria-label={t.copyResult}
            className="flex items-center gap-1 text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 disabled:opacity-35 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                <span className="text-emerald-600 dark:text-emerald-400">{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>{t.copyResult}</span>
              </>
            )}
          </button>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={expression}
          onChange={(e) => {
            setJustEvaluated(false);
            onChangeExpression(e.target.value);
          }}
          placeholder={t.expressionPlaceholder}
          aria-label="Calculator expression"
          data-testid="calc-expression-input"
          className="w-full bg-transparent text-right font-mono text-lg sm:text-xl text-slate-800 dark:text-slate-200 placeholder:text-slate-400/60 dark:placeholder:text-slate-600 focus:outline-none tabular-nums"
        />

        <div className="min-h-[44px] flex items-center justify-end">
          {inlineErrorMessage ? (
            <div
              role="alert"
              data-testid="calc-error"
              className="flex items-center gap-2 text-xs sm:text-sm font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{inlineErrorMessage}</span>
            </div>
          ) : (
            <div
              data-testid="calc-preview"
              className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-emerald-400 tabular-nums truncate"
            >
              {preview.ok && preview.formatted
                ? preview.formatted
                : expression.trim()
                ? ''
                : '0'}
            </div>
          )}
        </div>
      </div>

      {/* Memory Registers Row */}
      <div className="grid grid-cols-5 gap-1.5">
        {(['MC', 'MR', 'M+', 'M-', 'MS'] as const).map((memOp) => (
          <button
            key={memOp}
            type="button"
            disabled={memOp === 'MR' && memory === 0}
            onClick={() => handleMemoryOp(memOp)}
            className="h-9 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-40 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 transition-all active:scale-[0.96]"
          >
            {memOp}
          </button>
        ))}
      </div>

      {/* Scientific & Numeric Keypad (5-column Casio/TI ergonomics) */}
      <div className="grid grid-cols-5 gap-2">
        {/* Row 1: Shift / Hyp / Parens / Comma */}
        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback(soundEnabled, 'tap');
            setIsSecond((s) => !s);
          }}
          aria-pressed={isSecond}
          className={`${keyBase} text-xs font-mono font-bold border ${
            isSecond
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
              : 'bg-slate-100 dark:bg-slate-900 text-amber-600 dark:text-amber-400 border-slate-200 dark:border-slate-800 hover:border-amber-500/40'
          }`}
        >
          {t.secondFn}
        </button>

        <button
          type="button"
          onClick={() => {
            triggerTactileFeedback(soundEnabled, 'tap');
            setIsHyp((h) => !h);
          }}
          aria-pressed={isHyp}
          className={`${keyBase} text-xs font-mono font-bold border ${
            isHyp
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-xs'
              : 'bg-slate-100 dark:bg-slate-900 text-cyan-700 dark:text-cyan-400 border-slate-200 dark:border-slate-800 hover:border-cyan-500/40'
          }`}
        >
          {t.hyperbolicFn}
        </button>

        <button type="button" onClick={() => insertToken('(')} className={sciKeyClass}>
          (
        </button>
        <button type="button" onClick={() => insertToken(')')} className={sciKeyClass}>
          )
        </button>
        <button
          type="button"
          onClick={() => insertToken(',')}
          aria-label="Comma separator"
          className={sciKeyClass}
        >
          ,
        </button>

        {/* Row 2: Trig & Logarithms */}
        <button
          type="button"
          onClick={() => insertToken(trigSin.token)}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {trigSin.hint}
          </span>
          <span>{trigSin.label}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(trigCos.token)}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {trigCos.hint}
          </span>
          <span>{trigCos.label}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(trigTan.token)}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {trigTan.hint}
          </span>
          <span>{trigTan.label}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(isSecond ? '10^(' : 'log(')}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'log' : '10ˣ'}
          </span>
          <span>{isSecond ? '10ˣ' : 'log'}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(isSecond ? 'exp(' : 'ln(')}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'ln' : 'eˣ'}
          </span>
          <span>{isSecond ? 'eˣ' : 'ln'}</span>
        </button>

        {/* Row 3: Powers, Roots, Factorial, Combinatorics, Mod */}
        <button
          type="button"
          onClick={() => insertToken(isSecond ? '³' : '²', { replaceOnFresh: false })}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'x²' : 'x³'}
          </span>
          <span>{isSecond ? 'x³' : 'x²'}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(isSecond ? 'cbrt(' : 'sqrt(')}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? '√' : '∛'}
          </span>
          <span>{isSecond ? '∛' : '√'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            insertToken(isSecond ? 'nthRoot(' : '^', {
              replaceOnFresh: isSecond,
            })
          }
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'xʸ' : 'ⁿ√'}
          </span>
          <span>{isSecond ? 'ⁿ√' : 'xʸ'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            insertToken(isSecond ? 'nCr(' : '!', {
              replaceOnFresh: isSecond,
            })
          }
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'n!' : 'nCr'}
          </span>
          <span>{isSecond ? 'nCr' : 'n!'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            insertToken(isSecond ? 'nPr(' : ' mod ', {
              replaceOnFresh: isSecond,
            })
          }
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'mod' : 'nPr'}
          </span>
          <span>{isSecond ? 'nPr' : 'mod'}</span>
        </button>

        {/* Row 4: Constants & Absolute / Negate */}
        <button
          type="button"
          onClick={() => insertToken(isSecond ? 'φ' : 'π')}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'π' : 'φ'}
          </span>
          <span>{isSecond ? 'φ' : 'π'}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken(isSecond ? 'exp(' : 'e')}
          className={sciKeyClass}
        >
          <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mb-0.5">
            {isSecond ? 'e' : 'exp'}
          </span>
          <span>{isSecond ? 'exp' : 'e'}</span>
        </button>

        <button
          type="button"
          onClick={() => insertToken('abs(')}
          className={sciKeyClass}
        >
          |x|
        </button>

        <button
          type="button"
          onClick={handleNegate}
          aria-label="Negate"
          className={sciKeyClass}
        >
          ±
        </button>

        <button
          type="button"
          onClick={() => insertToken('ANS')}
          className={`${sciKeyClass} text-emerald-700 dark:text-emerald-400 font-semibold`}
        >
          ANS
        </button>

        {/* Row 5: 7 8 9 DEL AC */}
        <button type="button" onClick={() => insertToken('7')} className={numKeyClass}>
          7
        </button>
        <button type="button" onClick={() => insertToken('8')} className={numKeyClass}>
          8
        </button>
        <button type="button" onClick={() => insertToken('9')} className={numKeyClass}>
          9
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Backspace"
          className={`${keyBase} bg-amber-500/10 hover:bg-amber-500/18 text-amber-700 dark:text-amber-300 border border-amber-500/25`}
        >
          <Delete className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleClear}
          className={`${keyBase} bg-rose-500/10 hover:bg-rose-500/18 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-mono font-bold`}
        >
          AC
        </button>

        {/* Row 6: 4 5 6 × ÷ */}
        <button type="button" onClick={() => insertToken('4')} className={numKeyClass}>
          4
        </button>
        <button type="button" onClick={() => insertToken('5')} className={numKeyClass}>
          5
        </button>
        <button type="button" onClick={() => insertToken('6')} className={numKeyClass}>
          6
        </button>
        <button type="button" onClick={() => insertToken('×')} className={opKeyClass}>
          ×
        </button>
        <button type="button" onClick={() => insertToken('÷')} className={opKeyClass}>
          ÷
        </button>

        {/* Row 7: 1 2 3 + − */}
        <button type="button" onClick={() => insertToken('1')} className={numKeyClass}>
          1
        </button>
        <button type="button" onClick={() => insertToken('2')} className={numKeyClass}>
          2
        </button>
        <button type="button" onClick={() => insertToken('3')} className={numKeyClass}>
          3
        </button>
        <button type="button" onClick={() => insertToken('+')} className={opKeyClass}>
          +
        </button>
        <button type="button" onClick={() => insertToken('−')} className={opKeyClass}>
          −
        </button>

        {/* Row 8: 0 . 00 = (2 cols) */}
        <button type="button" onClick={() => insertToken('0')} className={numKeyClass}>
          0
        </button>
        <button type="button" onClick={() => insertToken('.')} className={numKeyClass}>
          .
        </button>
        <button type="button" onClick={() => insertToken('00')} className={numKeyClass}>
          00
        </button>
        <button
          type="button"
          onClick={handleEvaluate}
          aria-label="Evaluate"
          className={`${keyBase} col-span-2 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 text-xl font-mono font-bold shadow-sm`}
        >
          =
        </button>
      </div>

      <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 hidden sm:block">
        {t.keyboardHint}
      </p>
    </section>
  );
};
