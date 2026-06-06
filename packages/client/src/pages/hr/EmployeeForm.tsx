import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, ArrowRight } from 'lucide-react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

const roles = [
  { value: 'CASHIER', label: 'كاشير' },
  { value: 'SUPERVISOR', label: 'مشرف' },
  { value: 'HR', label: 'موارد بشرية' },
  { value: 'ADMIN', label: 'مدير النظام' },
];

export default function EmployeeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '',
    role: 'CASHIER', nationalId: '', jobTitle: '',
    basicSalary: 0, hireDate: '', address: '',
  });

  const { isLoading: loadingEmployee } = useQuery({
    queryKey: ['employee', id],
    queryFn: async () => {
      const res = await api.get(`/employees/${id}`);
      const u = res.data;
      setForm({
        fullName: u.fullName || '',
        email: u.email || '',
        password: '',
        phone: u.phone || '',
        role: u.role || 'CASHIER',
        nationalId: u.employee?.nationalId || '',
        jobTitle: u.employee?.jobTitle || '',
        basicSalary: Number(u.employee?.basicSalary) || 0,
        hireDate: u.employee?.hireDate ? u.employee.hireDate.slice(0, 10) : '',
        address: u.employee?.address || '',
      });
      return res.data;
    },
    enabled: isEdit,
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) {
        const { email, password, ...rest } = data;
        await api.put(`/employees/${id}`, password ? data : rest);
      } else {
        await api.post('/employees', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success(isEdit ? 'تم تحديث بيانات الموظف' : 'تم إضافة الموظف بنجاح');
      navigate('/hr/employees');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ ...form, basicSalary: Number(form.basicSalary) });
  };

  if (isEdit && loadingEmployee) {
    return <div className="text-center py-12 text-surface-400">جاري التحميل...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/hr/employees')} className="btn-ghost p-2">
          <ArrowRight className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-surface-900">
            {isEdit ? 'تعديل بيانات الموظف' : 'إضافة موظف'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">الاسم الكامل</label>
            <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div>
            <label className="label">البريد الإلكتروني</label>
            <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required dir="ltr" />
          </div>
          {!isEdit && (
            <div>
              <label className="label">كلمة المرور</label>
              <input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!isEdit} />
            </div>
          )}
          <div>
            <label className="label">رقم الجوال</label>
            <input type="tel" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" />
          </div>
          <div>
            <label className="label">رقم الهوية</label>
            <input className="input" value={form.nationalId} onChange={(e) => setForm({ ...form, nationalId: e.target.value })} required />
          </div>
          <div>
            <label className="label">المسمى الوظيفي</label>
            <input className="input" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required />
          </div>
          <div>
            <label className="label">الصفة</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roles.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">الراتب الأساسي</label>
            <input type="number" className="input" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })} required min="0" />
          </div>
          <div>
            <label className="label">تاريخ التعيين</label>
            <input type="date" className="input" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} required />
          </div>
          <div className="md:col-span-2">
            <label className="label">العنوان</label>
            <textarea className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t border-surface-100">
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            <Save className="h-4 w-4" />
            {mutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
          </button>
          <button type="button" onClick={() => navigate('/hr/employees')} className="btn-secondary">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}
