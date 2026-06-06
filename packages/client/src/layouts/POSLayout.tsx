import { Outlet, Link } from 'react-router-dom';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { OfflineBanner } from '../components/offline/OfflineBanner';

export default function POSLayout() {
  useOnlineStatus();

  return (
    <div className="h-screen flex flex-col bg-surface-50">
      <OfflineBanner />
      <header className="bg-surface-800 text-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingCart className="h-6 w-6 text-primary-400" />
          <h1 className="text-lg font-bold">نقطة البيع</h1>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-surface-300 hover:text-white transition-colors"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للوحة التحكم
        </Link>
      </header>
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
