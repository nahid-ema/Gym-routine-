import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 text-center"
    >
      <div className="max-w-xl mx-auto flex items-center justify-center gap-2 text-[11px] font-medium text-amber-300">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>Offline Mode — Workouts save locally on this device.</span>
      </div>
    </div>
  );
};
