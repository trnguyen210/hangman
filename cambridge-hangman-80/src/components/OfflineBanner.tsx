import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface OfflineBannerProps {
  message: string;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ message }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-18 left-3 right-3 sm:bottom-4 sm:left-auto sm:right-4 sm:max-w-sm z-40 flex items-center gap-2 rounded-xl border border-[#e5b56f]/45 bg-[#2a2315] px-3.5 py-2 text-xs font-medium text-[#fae1b6] shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-[#f1c47b]" />
      <span>{message}</span>
    </div>
  );
};
