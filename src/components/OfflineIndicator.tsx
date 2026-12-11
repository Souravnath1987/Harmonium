import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-3 right-3 z-40 flex items-center gap-2 rounded-lg border border-[#c89d54]/45 bg-[#1b0e08]/95 px-3 py-1.5 text-xs font-medium text-[#ecd5a8] shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#d8af62]" aria-hidden="true" />
      <span className="font-bengali">অফলাইন মোড</span>
    </div>
  );
}
