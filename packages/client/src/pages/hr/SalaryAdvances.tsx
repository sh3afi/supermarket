import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, HandCoins, Search } from 'lucide-react';
import api from '../../lib/axios';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

export default function SalaryAdvances() {
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ employeeId: '', amount: '', date: '', reason: '' });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/employees?limit=200');
      return res.data?.data || [];
    },
  });

  const { data: advances, isLoading } = useQuery({
    queryKey: ['salary-advances', { search }],
    queryFn: async () => {
      const res = await api.get(`/salary-advances?limit=50`);
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await api.post('/salary-advances', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salary-advances'] });
      toast.success('تم إضافة السلفة بنجاح');
      setShowForm(false);
      setForm({ employeeId: '', amount: '', date: '', reason: '' });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/salary-advances/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salary-advances'] });
      toast.success('تم حذف السلفة');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.amount) return;
    createMutation.mutate({
      employeeId: Number(form.employeeId),
      amount: Number(form.amount),
      date: form.date || undefined,
      reason: form.reason || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">سلف الرواتب</h1>
          <p className="text-surface-500 mt-1">إدارة السلف المقدمة للموظفين قبل استحقاق الراتب</p>
        </div>
        {can('payroll.create') && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="h-4 w-4" />
            إضافة سلفة
          </button>
        )}
      </div>

      {showForm && (
        <div className="card">
          <h3 className="font-semibold mb-4">إضافة سلفة جديدة</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="label">الموظف</label>
                <select
                  className="input"
                  value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                  required
                >
                  <option value="">اختر موظف...</option>
                  {Array.isArray(employees) && employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} - {emp.employee?.jobTitle || ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">المبلغ (ر.س)</label>
                <input
                  type="number"
                  className="input"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="0"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="label">التاريخ</label>
                <input
                  type="date"
                  className="input"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <label className="label">السبب (اختياري)</label>
                <input
                  className="input"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="سبب السلفة..."
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'جاري...' : 'حفظ السلفة'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                إلغاء
              </button>
            </div>
          </form>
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
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">المبلغ</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">التاريخ</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">السبب</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">صرفها</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الحالة</th>
                  <th className="text-left p-3 text-sm font-semibold text-surface-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {advances?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-surface-400">
                      <HandCoins className="h-10 w-10 mx-auto mb-2 opacity-50" />
                      لا توجد سلف مسجلة
                    </td>
                  </tr>
                ) : (
                  advances?.data?.map((adv: any) => (
                    <tr key={adv.id} className="border-b border-surface-100 hover:bg-surface-50">
                      <td className="p-3">
                        <div>
                          <p className="text-sm font-medium text-surface-900">
                            {adv.employee?.user?.fullName}
                          </p>
                          <p className="text-xs text-surface-400">{adv.employee?.user?.id}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="text-sm font-bold text-red-600">
                          -{new Intl.NumberFormat('ar-SA').format(adv.amount)} ر.س
                        </span>
                      </td>
                      <td className="p-3 text-sm text-surface-700">
                        {new Date(adv.date).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-surface-500">
                        {adv.reason || '-'}
                      </td>
                      <td className="p-3 text-sm text-surface-600">
                        {adv.issuedBy?.fullName}
                      </td>
                      <td className="p-3">
                        <span className={`badge ${adv.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                          {adv.status === 'PENDING' ? 'قيد الانتظار' : 'تم الخصم'}
                        </span>
                      </td>
                      <td className="p-3 text-left">
                        {adv.status === 'PENDING' && can('payroll.create') && (
                          <button
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف هذه السلفة؟')) {
                                deleteMutation.mutate(adv.id);
                              }
                            }}
                            className="btn-ghost p-2 text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {advances?.meta && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-100">
                <p className="text-sm text-surface-500">
                  إجمالي السلف: {advances.meta.total}
                  {' | '}
                  إجمالي المبلغ: {new Intl.NumberFormat('ar-SA').format(
                    advances.data.reduce((sum: number, a: any) => sum + a.amount, 0)
                  )} ر.س
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
