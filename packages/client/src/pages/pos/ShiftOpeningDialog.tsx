import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { DollarSign } from 'lucide-react';
import api from '../../lib/axios';
import { usePOSStore } from '../../lib/store/posStore';
import toast from 'react-hot-toast';

export function ShiftOpeningDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const setShiftOpen = usePOSStore((s) => s.setShiftOpen);
  const setCurrentShiftId = usePOSStore((s) => s.setCurrentShiftId);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (startingFloat: number) => {
      const res = await api.post('/pos/shift/open', { startingFloat });
      return res.data;
    },
    onSuccess: (data) => {
      setShiftOpen(true);
      setCurrentShiftId(data.id);
      queryClient.invalidateQueries({ queryKey: ['current-shift'] });
      toast.success('تم فتح الوردية بنجاح');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const quickAmounts = [100, 200, 500, 1000, 2000];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 mb-4">
            <DollarSign className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-xl font-bold text-surface-900">فتح وردية جديدة</h2>
          <p className="text-surface-500 mt-1">يرجى إدخال مبلغ العهدة لبدء الوردية</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">مبلغ العهدة (ر.س)</label>
            <input
              type="number"
              className="input text-center text-2xl font-bold h-16"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="0"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {quickAmounts.map((q) => (
              <button
                key={q}
                onClick={() => setAmount(String(q))}
                className="btn-secondary text-lg font-bold py-4"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => mutation.mutate(Number(amount))}
              className="btn-primary flex-1 text-lg py-4"
              disabled={!amount || Number(amount) <= 0 || mutation.isPending}
            >
              {mutation.isPending ? 'جاري...' : 'فتح الوردية'}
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
