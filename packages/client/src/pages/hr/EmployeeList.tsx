import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, User } from 'lucide-react';
import api from '../../lib/axios';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

export default function EmployeeList() {
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['employees', { search, page }],
    queryFn: async () => {
      const res = await api.get(`/employees?search=${search}&page=${page}&limit=20`);
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/employees/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success('تم حذف الموظف بنجاح');
    },
  });

  const roleLabels: Record<string, string> = {
    ADMIN: 'مدير النظام',
    HR: 'موارد بشرية',
    SUPERVISOR: 'مشرف',
    CASHIER: 'كاشير',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">الموظفين</h1>
          <p className="text-surface-500 mt-1">إدارة بيانات الموظفين</p>
        </div>
        {can('employees.create') && (
          <Link to="/hr/employees/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            إضافة موظف
          </Link>
        )}
      </div>

      <div className="card">
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" />
          <input
            type="text"
            className="input pr-10"
            placeholder="بحث عن موظف..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-surface-400">جاري التحميل...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200">
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الموظف</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">رقم الهوية</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">المسمى</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الصفة</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الراتب</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الحالة</th>
                  <th className="text-left p-3 text-sm font-semibold text-surface-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {data?.data?.map((user: any) => (
                  <tr key={user.id} className="border-b border-surface-100 hover:bg-surface-50">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center">
                          <User className="h-4 w-4 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-surface-900">{user.fullName}</p>
                          <p className="text-xs text-surface-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-surface-700">{user.employee?.nationalId || '-'}</td>
                    <td className="p-3 text-sm text-surface-700">{user.employee?.jobTitle || '-'}</td>
                    <td className="p-3">
                      <span className="badge bg-primary-100 text-primary-700">
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-surface-700">
                      {user.employee?.basicSalary
                        ? new Intl.NumberFormat('ar-SA').format(Number(user.employee.basicSalary)) + ' ر.س'
                        : '-'}
                    </td>
                    <td className="p-3">
                      <span className={`badge ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {user.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="p-3 text-left">
                      <div className="flex items-center gap-2 justify-end">
                        {can('employees.update') && (
                          <Link
                            to={`/hr/employees/${user.id}/edit`}
                            className="btn-ghost p-2"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        )}
                        {can('employees.delete') && (
                          <button
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
                                deleteMutation.mutate(user.id);
                              }
                            }}
                            className="btn-ghost p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data?.meta && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-100">
                <p className="text-sm text-surface-500">
                  إجمالي: {data.meta.total} موظف
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary text-sm"
                  >
                    السابق
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= (data.meta.totalPages || 1)}
                    className="btn-secondary text-sm"
                  >
                    التالي
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
