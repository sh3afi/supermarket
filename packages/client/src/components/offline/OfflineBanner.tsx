import { WifiOff } from 'lucide-react';
import { useUIStore } from '../../lib/store/uiStore';

export function OfflineBanner() {
  const isOnline = useUIStore((s) => s.isOnline);

  if (isOnline) return null;

  return (
    <div className="bg-amber-500 text-white px-4 py-2 text-sm font-medium text-center flex items-center justify-center gap-2">
      <WifiOff className="h-4 w-4" />
      أنت تعمل دون اتصال بالإنترنت. سيتم مزامنة البيانات تلقائياً عند استعادة الاتصال.
    </div>
  );
}
