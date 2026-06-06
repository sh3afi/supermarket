import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Filter } from 'lucide-react';
import api from '../../lib/axios';
import { useAuthStore } from '../../lib/store/authStore';
import toast from 'react-hot-toast';

export default function AttendanceLog() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [filterUserId, setFilterUserId] = useState<number | undefined>();

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/employees?limit=100');
      return res.data?.data || [];
    },
  });

  const { data: attendance, isLoading } = useQuery({
    queryKey: ['attendance', { userId: filterUserId }],
    queryFn: async () => {
      const params = filterUserId ? `?userId=${filterUserId}` : '';
      const res = await api.get(`/attendance${params}`);
      return res.data;
    },
  });

  const clockMutation = useMutation({
    mutationFn: async (type: string) => {
      await api.post('/attendance/clock', { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('تم تسجيل الوقت بنجاح');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">الحضور والانصراف</h1>
          <p className="text-surface-500 mt-1">سجل تسجيل الوقت</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => clockMutation.mutate('CLOCK_IN')}
            className="btn-primary"
            disabled={clockMutation.isPending}
          >
            <Clock className="h-4 w-4" />
            تسجيل حضور
          </button>
          <button
            onClick={() => clockMutation.mutate('CLOCK_OUT')}
            className="btn-secondary"
            disabled={clockMutation.isPending}
          >
            تسجيل انصراف
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="h-4 w-4 text-surface-400" />
          <select
            className="input max-w-xs"
            value={filterUserId || ''}
            onChange={(e) => setFilterUserId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">جميع الموظفين</option>
            {Array.isArray(employees) && employees.map((emp: any) => (
              <option key={emp.id} value={emp.id}>{emp.fullName}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-surface-400">جاري التحميل...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200">
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">الموظف</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">النوع</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">التاريخ والوقت</th>
                  <th className="text-right p-3 text-sm font-semibold text-surface-600">المزامنة</th>
                </tr>
              </thead>
              <tbody>
                {attendance?.data?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-surface-400">لا توجد سجلات</td>
                  </tr>
                ) : (
                  attendance?.data?.map((record: any) => (
                    <tr key={record.id} className="border-b border-surface-100 hover:bg-surface-50">
                      <td className="p-3 text-sm text-surface-700">{record.user?.fullName}</td>
                      <td className="p-3">
                        <span className={`badge ${record.type === 'CLOCK_IN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {record.type === 'CLOCK_IN' ? 'حضور' : 'انصراف'}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-surface-700">
                        {new Date(record.timestamp).toLocaleString('ar-SA')}
                      </td>
                      <td className="p-3">
                        <span className={`badge ${record.isOfflineSync ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                          {record.isOfflineSync ? 'غير متصل' : 'مباشر'}
                        </span>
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
