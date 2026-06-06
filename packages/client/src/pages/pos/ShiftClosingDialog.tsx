import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Calculator, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../lib/axios';
import { usePOSStore } from '../../lib/store/posStore';
import toast from 'react-hot-toast';

export function ShiftClosingDialog({ shiftId, onClose }: { shiftId: number; onClose: () => void }) {
  const [cashAmount, setCashAmount] = useState('');
  const [cardAmount, setCardAmount] = useState('');
  const [note, setNote] = useState('');
  const setShiftOpen = usePOSStore((s) => s.setShiftOpen);
  const setCurrentShiftId = usePOSStore((s) => s.setCurrentShiftId);
  const clearCart = usePOSStore((s) => s.clearCart);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: { declaredCash: number; declaredCard: number; supervisorNote?: string }) => {
      const res = await api.put(`/pos/shift/${shiftId}/close`, data);
      return res.data;
    },
    onSuccess: (data) => {
      setShiftOpen(false);
      setCurrentShiftId(null);
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['shift-history'] });

      const rec = data.reconciliation;
      if (rec && !rec.isBalanced) {
        toast(
          `⚠️ يوجد عجز/زيادة!\nالنقد: ${rec.deficit > 0 ? `عجز ${rec.deficit}` : rec.surplus > 0 ? `زيادة ${rec.surplus}` : 'متوازن'}`,
          { icon: '⚠️', duration: 6000 },
        );
      } else {
        toast.success('تم إقفال الوردية بنجاح - متوازنة');
      }
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    },
  });

  const handleSubmit = () => {
    mutation.mutate({
      declaredCash: Number(cashAmount),
      declaredCard: Number(cardAmount),
      supervisorNote: note || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-lg mx-4 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
            <Calculator className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-surface-900">إقفال الوردية والتسوية</h2>
          <p className="text-surface-500 mt-1">يرجى إدخال المبالغ الفعلية التي تم عدها</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="label">النقد الفعلي (ر.س)</label>
            <input
              type="number"
              className="input text-center text-2xl font-bold h-16"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
              placeholder="0"
              autoFocus
            />
          </div>

          <div>
            <label className="label">الكارت الفعلي (ر.س)</label>
            <input
              type="number"
              className="input text-center text-2xl font-bold h-16"
              value={cardAmount}
              onChange={(e) => setCardAmount(e.target.value)}
              placeholder="0"
            />
          </div>

          <div>
            <label className="label">ملاحظة المشرف (اختياري)</label>
            <textarea
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="أي ملاحظات..."
            />
          </div>

          <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-800 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>سيتم مقارنة المبالغ المدخلة مع المبالغ المتوقعة تلقائياً وتسجيل أي عجز أو زيادة.</span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSubmit}
              className="btn-primary flex-1 text-lg py-4"
              disabled={!cashAmount || mutation.isPending}
            >
              {mutation.isPending ? 'جاري...' : 'تأكيد الإقفال والتسوية'}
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
