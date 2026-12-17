import React, { useEffect } from 'react';
import { X, Trash2, Clock, CornerDownLeft } from 'lucide-react';
import type { AngleMode } from '../utils/mathEngine';
import type { Translations } from '../utils/i18n';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  angleMode: AngleMode;
  timestamp: number;
}

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: HistoryEntry[];
  onReuseExpression: (expr: string) => void;
  onReuseResult: (res: string) => void;
  onClearHistory: () => void;
  t: Translations;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  entries,
  onReuseExpression,
  onReuseResult,
  onClearHistory,
  t,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.history}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-[#0B1119] border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.history}
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              ({entries.length})
            </span>
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.clearHistory}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {entries.length === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-6">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t.noHistoryTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
                {t.noHistoryDesc}
              </p>
            </div>
          ) : (
            entries.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-900/50 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>
                    {item.angleMode} ·{' '}
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="font-mono text-sm text-slate-700 dark:text-slate-300 break-all mb-1">
                  {item.expression}
                </div>
                <div className="font-mono text-lg font-semibold text-slate-900 dark:text-emerald-400 tabular-nums break-all mb-3">
                  = {item.result}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReuseExpression(item.expression);
                      onClose();
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <CornerDownLeft className="w-3 h-3" aria-hidden="true" />
                    <span>{t.reuseExpr}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReuseResult(item.result);
                      onClose();
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{t.reuseResult}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
