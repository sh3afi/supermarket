import { Request, Response, NextFunction } from 'express';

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
    'employees.read',
    'shifts.read',
    'attendance.read',
    'tasks.read', 'tasks.create', 'tasks.assign', 'tasks.review',
    'pos.reconciliation.approve', 'pos.cashdrop.create',
    'reports.read',
  ],
  CASHIER: [
    'pos.open', 'pos.close', 'pos.sell', 'pos.refund',
    'tasks.read', 'tasks.update.status',
    'attendance.clock',
    'products.read',
  ],
};

export function authorize(...actions: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role ?? 'CASHIER';
    const allowed = PERMISSIONS[role];
    if (!allowed) {
      return res.status(403).json({ message: 'لا تملك الصلاحية للوصول إلى هذا المورد' });
    }
    if (allowed.includes('*')) return next();
    const hasAll = actions.every(a => allowed.includes(a));
    if (!hasAll) {
      return res.status(403).json({ message: 'لا تملك الصلاحية للوصول إلى هذا المورد' });
    }
    next();
  };
}
