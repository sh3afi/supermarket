import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Clock, CheckCircle2, AlertCircle, ClipboardList, User } from 'lucide-react';
import api from '../../lib/axios';
import { useAuthStore } from '../../lib/store/authStore';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';

const columns = [
  { id: 'PENDING', label: 'قيد الانتظار', color: 'bg-amber-100 text-amber-700', icon: Clock },
  { id: 'IN_PROGRESS', label: 'جاري التنفيذ', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  { id: 'UNDER_REVIEW', label: 'بحاجة لمراجعة المشرف', color: 'bg-purple-100 text-purple-700', icon: ClipboardList },
  { id: 'COMPLETED', label: 'تم التنفيذ', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
];

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-blue-100 text-blue-600',
  HIGH: 'bg-amber-100 text-amber-600',
  URGENT: 'bg-red-100 text-red-600',
};

const priorityLabels: Record<string, string> = {
  LOW: 'منخفضة', MEDIUM: 'متوسطة', HIGH: 'عالية', URGENT: 'عاجلة',
};

export default function TaskBoard() {
  const user = useAuthStore((s) => s.user);
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM', dueDate: '', assigneeIds: [] as number[],
  });

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await api.get('/tasks?limit=100');
      return res.data;
    },
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/employees?limit=100');
      return res.data?.data || [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await api.put(`/tasks/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('تم تحديث حالة المهمة');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'حدث خطأ'),
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => api.post('/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('تم إنشاء المهمة');
      setShowForm(false);
      setForm({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assigneeIds: [] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'حدث خطأ'),
  });

  const tasks = tasksData?.data || [];

  const groupedTasks = columns.map((col) => ({
    ...col,
    tasks: tasks.filter((t: any) => t.status === col.id),
  }));

  const toggleAssignee = (id: number) => {
    setForm((f) => ({
      ...f,
      assigneeIds: f.assigneeIds.includes(id)
        ? f.assigneeIds.filter((a) => a !== id)
        : [...f.assigneeIds, id],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">لوحة المهام</h1>
          <p className="text-surface-500 mt-1">إدارة ومتابعة المهام</p>
        </div>
        {can('tasks.create') && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus className="h-4 w-4" />
            إضافة مهمة
          </button>
        )}
      </div>

      {showForm && (
        <div className="card">
          <h3 className="font-semibold mb-4">مهمة جديدة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">عنوان المهمة</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label">وصف المهمة</label>
              <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
            <div>
              <label className="label">الأولوية</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="LOW">منخفضة</option>
                <option value="MEDIUM">متوسطة</option>
                <option value="HIGH">عالية</option>
                <option value="URGENT">عاجلة</option>
              </select>
            </div>
            <div>
              <label className="label">تاريخ التسليم</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label">تعيين إلى</label>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(employees) && employees.map((emp: any) => (
                  <button
                    key={emp.id}
                    onClick={() => toggleAssignee(emp.id)}
                    className={`badge cursor-pointer transition-colors ${
                      form.assigneeIds.includes(emp.id)
                        ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-500'
                        : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
                    }`}
                  >
                    {emp.fullName}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createMutation.mutate(form)}
              className="btn-primary"
              disabled={!form.title || form.assigneeIds.length === 0}
            >
              حفظ
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">إلغاء</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-surface-400">جاري التحميل...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto">
          {groupedTasks.map((column) => (
            <div key={column.id} className="bg-surface-100/50 rounded-xl p-4 min-h-[400px]">
              <div className="flex items-center gap-2 mb-4">
                <column.icon className={`h-4 w-4 ${column.color.split(' ')[1]}`} />
                <h3 className="font-semibold text-surface-700">{column.label}</h3>
                <span className="text-xs text-surface-400 mr-auto">{column.tasks.length}</span>
              </div>

              <div className="space-y-3">
                {column.tasks.map((task: any) => (
                  <div key={task.id} className="card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-surface-900 line-clamp-2">{task.title}</h4>
                      <span className={`badge text-xs flex-shrink-0 ${priorityColors[task.priority] || ''}`}>
                        {priorityLabels[task.priority] || task.priority}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-xs text-surface-500 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center gap-2 text-xs text-surface-400">
                      <User className="h-3 w-3" />
                      {task.assignments?.map((a: any) => a.user.fullName).join(', ')}
                    </div>

                    {task.dueDate && (
                      <p className="text-xs text-surface-400">
                        📅 {new Date(task.dueDate).toLocaleDateString('ar-SA')}
                      </p>
                    )}

                    {task.status !== 'COMPLETED' && (
                      <div className="flex gap-1.5 pt-2 border-t border-surface-100">
                        {task.status === 'PENDING' && (
                          <button
                            onClick={() => updateStatus.mutate({ id: task.id, status: 'IN_PROGRESS' })}
                            className="btn-ghost text-xs py-2 flex-1"
                          >
                            بدء التنفيذ
                          </button>
                        )}
                        {task.status === 'IN_PROGRESS' && (
                          <button
                            onClick={() => updateStatus.mutate({ id: task.id, status: 'UNDER_REVIEW' })}
                            className="btn-ghost text-xs py-2 flex-1"
                          >
                            طلب مراجعة
                          </button>
                        )}
                        {task.status === 'UNDER_REVIEW' && (
                          <button
                            onClick={() => updateStatus.mutate({ id: task.id, status: 'COMPLETED' })}
                            className="btn-ghost text-xs py-2 flex-1 text-green-600"
                          >
                            إكمال المهمة
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
