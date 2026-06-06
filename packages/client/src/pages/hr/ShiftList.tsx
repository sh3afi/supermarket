import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../lib/axios';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

export default function ShiftList() {
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', nameAr: '', startTime: '', endTime: '', lateGrace: 15 });

  const { data: shifts = [] } = useQuery({
    queryKey: ['shifts'],
    queryFn: async () => {
      const res = await api.get('/shifts');
      return res.data;
    },
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ['shift-assignments'],
    queryFn: async () => {
      const res = await api.get('/shifts/assignments');
      return res.data;
    },
    enabled: can('shifts.read'),
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => api.post('/shifts', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('تم إضافة الوردية');
      setShowForm(false);
      setForm({ name: '', nameAr: '', startTime: '', endTime: '', lateGrace: 15 });
    },
  });

  const deleteAssignmentMutation = useMutation({
    mutationFn: async (id: number) => api.delete(`/shifts/assignments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shift-assignments'] });
      toast.success('تم إلغاء تعيين الوردية');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">الورديات</h1>
          <p className="text-surface-500 mt-1">إدارة الورديات والتعيينات</p>
        </div>
        {can('shifts.create') && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="h-4 w-4" />
            إضافة وردية
          </button>
        )}
      </div>

      {showForm && (
        <div className="card">
          <h3 className="font-semibold mb-4">إضافة وردية جديدة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">الاسم (إنجليزي)</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} dir="ltr" />
            </div>
            <div>
              <label className="label">الاسم (عربي)</label>
              <input className="input" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            </div>
            <div>
              <label className="label">وقت البداية</label>
              <input type="time" className="input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div>
              <label className="label">وقت النهاية</label>
              <input type="time" className="input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </div>
            <div>
              <label className="label">مهلة التأخير (دقائق)</label>
              <input type="number" className="input" value={form.lateGrace} onChange={(e) => setForm({ ...form, lateGrace: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => createMutation.mutate(form)} className="btn-primary">حفظ</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">إلغاء</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">الورديات</h3>
          <div className="space-y-3">
            {shifts.map((shift: any) => (
              <div key={shift.id} className="flex items-center justify-between p-4 bg-surface-50 rounded-xl">
                <div>
                  <p className="font-medium text-surface-900">{shift.nameAr}</p>
                  <p className="text-sm text-surface-500">
                    {shift.startTime} - {shift.endTime}
                  </p>
                </div>
                <span className="text-xs text-surface-400">مهلة: {shift.lateGrace} دقيقة</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">تعيينات الورديات</h3>
          <div className="space-y-3">
            {assignments.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">لا توجد تعيينات</p>
            ) : (
              assignments.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-4 bg-surface-50 rounded-xl">
                  <div>
                    <p className="font-medium text-surface-900">{a.user.fullName}</p>
                    <p className="text-sm text-surface-500">
                      {a.shift.nameAr} - {a.shift.startTime} إلى {a.shift.endTime}
                    </p>
                    <p className="text-xs text-surface-400">
                      من {new Date(a.startDate).toLocaleDateString('ar-SA')}
                      {a.endDate ? ` إلى ${new Date(a.endDate).toLocaleDateString('ar-SA')}` : ''}
                    </p>
                  </div>
                  {can('shifts.assign') && (
                    <button
                      onClick={() => deleteAssignmentMutation.mutate(a.id)}
                      className="btn-ghost p-2 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
