import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthGuard } from './components/guards/AuthGuard';
import { RoleGuard } from './components/guards/RoleGuard';
import DashboardLayout from './layouts/DashboardLayout';
import POSLayout from './layouts/POSLayout';

// Lazy-loaded pages
import { lazy, Suspense } from 'react';

const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const EmployeeList = lazy(() => import('./pages/hr/EmployeeList'));
const EmployeeForm = lazy(() => import('./pages/hr/EmployeeForm'));
const ShiftList = lazy(() => import('./pages/hr/ShiftList'));
const AttendanceLog = lazy(() => import('./pages/hr/AttendanceLog'));
const PayrollPage = lazy(() => import('./pages/hr/PayrollPage'));
const SalaryAdvances = lazy(() => import('./pages/hr/SalaryAdvances'));
const POSPage = lazy(() => import('./pages/pos/POSPage'));
const TaskBoard = lazy(() => import('./pages/tasks/TaskBoard'));
const ReportsPage = lazy(() => import('./pages/reports/ReportsPage'));

function Loading() {
  return (
    <div className="h-full flex items-center justify-center text-surface-400">
      جاري التحميل...
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Dashboard Layout */}
        <Route element={<AuthGuard><DashboardLayout /></AuthGuard>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />

          {/* HR */}
          <Route
            path="/hr/employees"
            element={<RoleGuard actions={['employees.read']}><EmployeeList /></RoleGuard>}
          />
          <Route
            path="/hr/employees/new"
            element={<RoleGuard actions={['employees.create']}><EmployeeForm /></RoleGuard>}
          />
          <Route
            path="/hr/employees/:id/edit"
            element={<RoleGuard actions={['employees.update']}><EmployeeForm /></RoleGuard>}
          />
          <Route
            path="/hr/shifts"
            element={<RoleGuard actions={['shifts.read']}><ShiftList /></RoleGuard>}
          />
          <Route
            path="/hr/attendance"
            element={<RoleGuard actions={['attendance.read']}><AttendanceLog /></RoleGuard>}
          />
          <Route
            path="/hr/payroll"
            element={<RoleGuard actions={['payroll.read']}><PayrollPage /></RoleGuard>}
          />
          <Route
            path="/hr/salary-advances"
            element={<RoleGuard actions={['payroll.read']}><SalaryAdvances /></RoleGuard>}
          />
          <Route
            path="/tasks"
            element={<RoleGuard actions={['tasks.read']}><TaskBoard /></RoleGuard>}
          />
          <Route
            path="/reports"
            element={<RoleGuard actions={['reports.read']}><ReportsPage /></RoleGuard>}
          />
        </Route>

        {/* POS Layout — full screen */}
        <Route element={<AuthGuard><POSLayout /></AuthGuard>}>
          <Route
            path="/pos"
            element={<RoleGuard actions={['pos.open']}><POSPage /></RoleGuard>}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
