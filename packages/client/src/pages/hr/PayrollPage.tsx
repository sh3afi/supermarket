import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usePermissions } from '../../hooks/usePermissions';
import { DollarSign, CheckCircle, Plus } from 'lucide-react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

export default function PayrollPage() {
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [showGenerate, setShowGenerate] = useState(false);
  const [genForm, setGenForm] = useState({ employeeId: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/employees?limit=100');
      return res.data?.data || [];
    },
  });

  const { data: payrolls, isLoading } = useQuery({
    queryKey: ['payrolls'],
    queryFn: async () => {
      const res = await api.get('/payroll');
      return res.data;
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      await api.post('/payroll/generate', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
      toast.success('تم إنشاء كشف الراتب');
      setShowGenerate(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.post(`/payroll/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
      toast.success('تم اعتماد الراتب');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">الرواتب</h1>
          <p className="text-surface-500 mt-1">إدارة كشوفات الرواتب</p>
        </div>
        {can('payroll.create') && (
          <button onClick={() => setShowGenerate(!showGenerate)} className="btn-primary">
            <Plus className="h-4 w-4" />
            إنشاء كشف راتب
          </button>
        )}
      </div>

      {showGenerate && (
        <div className="card">
          <h3 className="font-semibold mb-4">إنشاء كشف راتب جديد</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">الموظف</label>
              <select
                className="input"
                value={genForm.employeeId}
                onChange={(e) => setGenForm({ ...genForm, employeeId: e.target.value })}
              >
                <option value="">اختر موظف...</option>
                {Array.isArray(employees) && employees.map((emp: any) => (
                  <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">الشهر</label>
              <select
                className="input"
                value={genForm.month}
                onChange={(e) => setGenForm({ ...genForm, month: Number(e.target.value) })}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2000, m - 1).toLocaleString('ar-SA', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">السنة</label>
              <input
                type="number"
                className="input"
                value={genForm.year}
                onChange={(e) => setGenForm({ ...genForm, year: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => generateMutation.mutate({ employeeId: Number(genForm.employeeId), month: genForm.month, year: genForm.year })}
              className="btn-primary"
              disabled={!genForm.employeeId}
            >
              إنشاء
            </button>
            <button onClick={() => setShowGenerate(false)} className="btn-secondary">إلغاء</button>
          </div>
        </div>
      )}

      <div className="card">
        {isLoading ? (
          <div className="text-center py-12 text-surface-400">جاري التحميل...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200">
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الموظف</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الشهر</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الراتب الأساسي</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الخصومات</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">صافي الراتب</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الحالة</th>
                  <th className="text-left p-3 text-sm font-semibold text-surface-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {payrolls?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-surface-400">لا توجد كشوفات رواتب</td>
                  </tr>
                ) : (
                  payrolls?.data?.map((p: any) => (
                    <tr key={p.id} className="border-b border-surface-100 hover:bg-surface-50">
                      <td className="p-3 text-sm text-surface-700">{p.employee?.user?.fullName}</td>
                      <td className="p-3 text-sm text-surface-700">
                        {new Date(p.year, p.month - 1).toLocaleString('ar-SA', { month: 'long', year: 'numeric' })}
                      </td>
                      <td className="p-3 text-sm text-surface-700">
                        {new Intl.NumberFormat('ar-SA').format(Number(p.baseSalary))}
                      </td>
                      <td className="p-3 text-sm text-red-600">
                        -{new Intl.NumberFormat('ar-SA').format(Number(p.totalDeductions))}
                      </td>
                      <td className="p-3 text-sm font-bold text-surface-900">
                        {new Intl.NumberFormat('ar-SA').format(Number(p.netSalary))} ر.س
                      </td>
                      <td className="p-3">
                        <span className={`badge ${p.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {p.status === 'PAID' ? 'مدفوع' : 'قيد الانتظار'}
                        </span>
                      </td>
                      <td className="p-3 text-left">
                        {p.status === 'PENDING' && can('payroll.approve') && (
                          <button
                            onClick={() => approveMutation.mutate(p.id)}
                            className="btn-ghost p-2 text-green-600"
                            title="اعتماد"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
