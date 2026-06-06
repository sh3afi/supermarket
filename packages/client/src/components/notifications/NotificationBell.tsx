import { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications, useMarkAsRead, useMarkAllAsRead } from '../../hooks/useNotifications';

export function NotificationBell({ count: _count }: { count: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: notifications = [] } = useNotifications();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unread = notifications.filter((n: any) => !n.isRead).length;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative btn-ghost p-2"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-touch border border-surface-200 shadow-lg z-50">
          <div className="flex items-center justify-between p-4 border-b border-surface-100">
            <h3 className="font-semibold text-surface-900">الإشعارات</h3>
            {unread > 0 && (
              <button
                onClick={() => markAllAsRead.mutate()}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              >
                تحديد الكل كمقروء
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-surface-400 text-sm">
                لا توجد إشعارات
              </div>
            ) : (
              notifications.map((n: any) => (
                <div
                  key={n.id}
                  className={`p-4 border-b border-surface-50 cursor-pointer transition-colors hover:bg-surface-50 ${
                    !n.isRead ? 'bg-primary-50/50' : ''
                  }`}
                  onClick={() => {
                    if (!n.isRead) markAsRead.mutate(n.id);
                  }}
                >
                  <p className="text-sm font-medium text-surface-900">{n.title}</p>
                  <p className="text-xs text-surface-500 mt-1">{n.body}</p>
                  <p className="text-xs text-surface-400 mt-1">
                    {new Date(n.createdAt).toLocaleString('ar-SA')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
