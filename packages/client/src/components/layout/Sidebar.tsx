import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Clock, CalendarClock,
  ShoppingCart, ClipboardList, Bell, DollarSign,
  FileText, LogOut, HandCoins,
} from 'lucide-react';
import { useLogout, usePermissions } from '../../hooks';

const menuItems = [
  { label: 'لوحة التحكم', icon: LayoutDashboard, path: '/', actions: [] },
  { label: 'الموظفين', icon: Users, path: '/hr/employees', actions: ['employees.read'] },
  { label: 'الورديات', icon: CalendarClock, path: '/hr/shifts', actions: ['shifts.read'] },
  { label: 'الحضور', icon: Clock, path: '/hr/attendance', actions: ['attendance.read'] },
  { label: 'الرواتب', icon: DollarSign, path: '/hr/payroll', actions: ['payroll.read'] },
  { label: 'سلف الرواتب', icon: HandCoins, path: '/hr/salary-advances', actions: ['payroll.read'] },
  { label: 'نقطة البيع', icon: ShoppingCart, path: '/pos', actions: ['pos.open'] },
  { label: 'المهام', icon: ClipboardList, path: '/tasks', actions: ['tasks.read'] },
  { label: 'التقارير', icon: FileText, path: '/reports', actions: ['reports.read'] },
];

export function Sidebar() {
  const logout = useLogout();
  const { can } = usePermissions();

  const visibleItems = menuItems.filter(
    (item) => item.actions.length === 0 || can(...item.actions),
  );

  return (
    <aside className="fixed right-0 top-0 h-screen w-64 bg-surface-800 text-white flex flex-col z-40">
      <div className="p-5 border-b border-surface-700">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <ShoppingCart className="h-6 w-6 text-primary-400" />
          السوبرماركت
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-touch text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-surface-300 hover:bg-surface-700 hover:text-white'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-surface-700">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-touch text-sm font-medium text-surface-300 hover:bg-red-600/20 hover:text-red-400 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}
