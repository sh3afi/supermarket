import { useAuthStore } from '../lib/store/authStore';

const PERMISSIONS: Record<string, string[]> = {
  ADMIN: ['*'],
  HR: [
    'employees.read', 'employees.create', 'employees.update', 'employees.delete',
    'shifts.read', 'shifts.create', 'shifts.update', 'shifts.assign',
    'attendance.read', 'attendance.export',
    'payroll.read', 'payroll.create', 'payroll.update', 'payroll.approve',
    'reports.read',
  ],
  SUPERVISOR: [
    'employees.read', 'shift.read', 'attendance.read',
    'tasks.read', 'tasks.create', 'tasks.assign', 'tasks.review',
    'pos.reconciliation.approve', 'pos.cashdrop.create',
    'reports.read',
  ],
  CASHIER: [
    'pos.open', 'pos.close', 'pos.sell', 'pos.refund',
    'tasks.read', 'tasks.update.status',
    'attendance.clock', 'products.read',
  ],
};

export function usePermissions() {
  const role = useAuthStore((s) => s.user?.role ?? 'CASHIER');

  const can = (...actions: string[]) => {
    const allowed = PERMISSIONS[role];
    if (!allowed) return false;
    if (allowed.includes('*')) return true;
    return actions.every((a) => allowed.includes(a));
  };

  return { role, can };
}
