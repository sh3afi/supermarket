import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users, CalendarClock, Clock, DollarSign,
  ShoppingCart, ClipboardList, TrendingUp, AlertTriangle,
} from 'lucide-react';
import api from '../../lib/axios';
import { usePermissions } from '../../hooks/usePermissions';

export default function Dashboard() {
  const { can } = usePermissions();

  const { data: todayAttendance } = useQuery({
    queryKey: ['attendance-today'],
    queryFn: async () => {
      const res = await api.get('/attendance/today');
      return res.data;
    },
    enabled: can('attendance.read'),
  });

  const { data: employeesRes } = useQuery({
    queryKey: ['employees-count'],
    queryFn: async () => {
      const res = await api.get('/employees?limit=1');
      return res.data;
    },
    enabled: can('employees.read'),
  });

  const { data: shifts } = useQuery({
    queryKey: ['shifts-list'],
    queryFn: async () => {
      const res = await api.get('/shifts');
      return res.data;
    },
    enabled: can('shifts.read'),
  });

  const { data: payrollRes } = useQuery({
    queryKey: ['payroll-count'],
    queryFn: async () => {
      const res = await api.get('/payroll?limit=1');
      return res.data;
    },
    enabled: can('payroll.read'),
  });

  const { data: tasksRes } = useQuery({
    queryKey: ['tasks-pending'],
    queryFn: async () => {
      const res = await api.get('/tasks?status=PENDING&limit=1');
      return res.data;
    },
    enabled: can('tasks.read'),
  });

  const { data: reportSummary } = useQuery({
    queryKey: ['report-summary'],
    queryFn: async () => {
      const res = await api.get('/pos/reconciliation/report/deficit-surplus');
      return res.data;
    },
    enabled: can('reports.read'),
  });

  const clockIns = Array.isArray(todayAttendance)
    ? todayAttendance.filter((a: any) => a.type === 'CLOCK_IN').length
    : 0;
  const clockOuts = Array.isArray(todayAttendance)
    ? todayAttendance.filter((a: any) => a.type === 'CLOCK_OUT').length
    : 0;

  const todayTotal = clockIns + clockOuts;

  const statCards = [
    { label: 'الموظفين', icon: Users, color: 'bg-blue-500', path: '/hr/employees', action: 'employees.read', value: employeesRes?.meta?.total ?? 0 },
    { label: 'الورديات', icon: CalendarClock, color: 'bg-purple-500', path: '/hr/shifts', action: 'shifts.read', value: Array.isArray(shifts) ? shifts.length : 0 },
    { label: 'الحضور اليوم', icon: Clock, color: 'bg-green-500', path: '/hr/attendance', action: 'attendance.read', value: todayTotal },
    { label: 'المبيعات', icon: TrendingUp, color: 'bg-amber-500', path: '/pos', action: 'pos.open', value: reportSummary?.summary?.totalShifts ?? 0 },
    { label: 'المهام', icon: ClipboardList, color: 'bg-rose-500', path: '/tasks', action: 'tasks.read', value: tasksRes?.meta?.total ?? 0 },
    { label: 'الرواتب', icon: DollarSign, color: 'bg-teal-500', path: '/hr/payroll', action: 'payroll.read', value: payrollRes?.meta?.total ?? 0 },
  ];

  const visibleCards = statCards.filter(
    (card) => !card.action || can(card.action),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">لوحة التحكم</h1>
        <p className="text-surface-500 mt-1">نظرة عامة على النظام</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCards.map((card) => (
          <Link
            key={card.path}
            to={card.path}
            className="card hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between">
              <div className={`h-12 w-12 rounded-xl ${card.color} flex items-center justify-center`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-surface-900">{card.value}</p>
            <p className="text-sm text-surface-500 group-hover:text-surface-700 transition-colors">
              {card.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {can('attendance.read') && (
          <div className="card">
            <h3 className="font-semibold text-surface-900 mb-4">الحضور اليوم</h3>
            <div className="flex gap-6">
              <div className="flex-1 bg-green-50 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-green-600">{clockIns}</p>
                <p className="text-sm text-green-700 mt-1">حضور</p>
              </div>
              <div className="flex-1 bg-red-50 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-red-600">{clockOuts}</p>
                <p className="text-sm text-red-700 mt-1">انصراف</p>
              </div>
            </div>
          </div>
        )}

        {can('tasks.read') && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-surface-900">المهام قيد الانتظار</h3>
              <Link
                to="/tasks"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                عرض الكل
              </Link>
            </div>
            {Array.isArray(tasksRes?.data) && tasksRes.data.length > 0 ? (
              <div className="space-y-3">
                {tasksRes.data.slice(0, 5).map((task: any) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 bg-surface-50 rounded-xl"
                  >
                    <div>
                      <p className="text-sm font-medium text-surface-900">{task.title}</p>
                      <p className="text-xs text-surface-400 mt-1">
                        أولوية: {task.priority === 'HIGH' ? 'عالية' : task.priority === 'URGENT' ? 'عاجلة' : 'متوسطة'}
                      </p>
                    </div>
                    <span className="badge bg-amber-100 text-amber-700">
                      قيد الانتظار
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-surface-400">
                <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">لا توجد مهام معلقة</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
