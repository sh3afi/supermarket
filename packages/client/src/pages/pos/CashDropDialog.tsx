import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import api from '../../lib/axios';
import { usePOSStore } from '../../lib/store/posStore';
import toast from 'react-hot-toast';

export function CashDropDialog({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const currentShiftId = usePOSStore((s) => s.currentShiftId);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: { cashierShiftId: number; amount: number; reason: string }) => {
      const res = await api.post('/pos/cash-drop', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-shift'] });
      toast.success('تم السحب الصامت بنجاح');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-purple-100 mb-4">
            <Shield className="h-8 w-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-surface-900">السحب الصامت</h2>
          <p className="text-surface-500 mt-1">سحب مبلغ من الدرج إلى الخزنة</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">مبلغ السحب (ر.س)</label>
            <input
              type="number"
              className="input text-center text-2xl font-bold h-16"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoFocus
            />
          </div>

          <div>
            <label className="label">سبب السحب</label>
            <select
              className="input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="">اختر سبب...</option>
              <option value="تجميع مبيعات">تجميع مبيعات</option>
              <option value="مبلغ كبير في الدرج">مبلغ كبير في الدرج</option>
              <option value="نهاية الوردية - سحب جزئي">نهاية الوردية - سحب جزئي</option>
              <option value="تحويل للخزنة الرئيسية">تحويل للخزنة الرئيسية</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => mutation.mutate({ cashierShiftId: currentShiftId!, amount: Number(amount), reason })}
              className="btn-primary flex-1 text-lg py-4"
              disabled={!amount || Number(amount) <= 0 || !reason || mutation.isPending}
            >
              {mutation.isPending ? 'جاري...' : 'تأكيد السحب'}
            </button>
            <button onClick={onClose} className="btn-secondary flex-1 text-lg py-4">
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
