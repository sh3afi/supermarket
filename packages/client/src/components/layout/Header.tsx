import { Menu, User, Wifi, WifiOff } from 'lucide-react';
import { useAuthStore } from '../../lib/store/authStore';
import { useUIStore } from '../../lib/store/uiStore';
import { useUnreadCount } from '../../hooks/useNotifications';
import { NotificationBell } from '../notifications/NotificationBell';
import { OfflineBanner } from '../offline/OfflineBanner';

export function Header() {
  const user = useAuthStore((s) => s.user);
  const { toggleSidebar, isOnline } = useUIStore();
  const { data: unreadCount = 0 } = useUnreadCount();

  const roleLabels: Record<string, string> = {
    ADMIN: 'مدير النظام',
    HR: 'موارد بشرية',
    SUPERVISOR: 'مشرف',
    CASHIER: 'كاشير',
  };

  return (
    <>
      <OfflineBanner />
      <header className="sticky top-0 z-30 bg-white border-b border-surface-200 shadow-sm">
        <div className="flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleSidebar}
              className="btn-ghost p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-surface-500">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span>{isOnline ? 'متصل' : 'غير متصل'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell count={unreadCount} />
            <div className="flex items-center gap-3">
              <div className="text-left">
                <p className="text-sm font-medium text-surface-900">
                  {user?.fullName}
                </p>
                <p className="text-xs text-surface-500">
                  {user?.role ? roleLabels[user.role] || user.role : ''}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                <User className="h-5 w-5 text-primary-600" />
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
