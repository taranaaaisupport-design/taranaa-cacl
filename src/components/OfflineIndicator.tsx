import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Translations } from '../utils/i18n';

interface OfflineIndicatorProps {
  t: Translations;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ t }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      data-testid="pwa-offline-indicator"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-40 rounded-xl border border-amber-500/40 bg-amber-50 dark:bg-[#17120A] text-amber-900 dark:text-amber-200 px-3.5 py-2.5 text-xs font-medium shadow-lg flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
      <span>{t.offlineStatus}</span>
    </div>
  );
};
