import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, TrendingDown, TrendingUp, Scale, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../lib/axios';

export default function ReportsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['reports-deficit-surplus', from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      const res = await api.get(`/pos/reconciliation/report/deficit-surplus?${params}`);
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">التقارير</h1>
        <p className="text-surface-500 mt-1">تقرير العجز والفائض في التسويات</p>
      </div>

      <div className="card p-4">
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">من تاريخ</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">إلى تاريخ</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="input"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-surface-400">جاري التحميل...</div>
      ) : data?.summary ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <TrendingDown className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">إجمالي العجز</p>
                  <p className="text-xl font-bold text-surface-900">
                    {Number(data.summary.totalDeficit).toLocaleString('ar-SA')} ر.س
                  </p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">إجمالي الفائض</p>
                  <p className="text-xl font-bold text-surface-900">
                    {Number(data.summary.totalSurplus).toLocaleString('ar-SA')} ر.س
                  </p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">متوازنة</p>
                  <p className="text-xl font-bold text-surface-900">{data.summary.balancedShifts}</p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">غير متوازنة</p>
                  <p className="text-xl font-bold text-surface-900">{data.summary.unbalancedShifts}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-surface-50 border-b border-surface-200">
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">الكاشير</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">تاريخ التسوية</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">النقدي (النظام)</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">النقدي (فعلي)</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">بطاقة (النظام)</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">بطاقة (فعلي)</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">العجز</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">الفائض</th>
                    <th className="text-right p-3 text-sm font-semibold text-surface-600">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {data.reconciliations?.map((r: any) => (
                    <tr key={r.id} className="border-b border-surface-100 hover:bg-surface-50">
                      <td className="p-3 text-sm text-surface-900">{r.cashierShift?.user?.fullName}</td>
                      <td className="p-3 text-sm text-surface-600">
                        {new Date(r.reconciledAt).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-surface-900">
                        {Number(r.cashSystem).toLocaleString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-surface-900">
                        {Number(r.cashPhysical).toLocaleString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-surface-900">
                        {Number(r.cardSystem).toLocaleString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-surface-900">
                        {Number(r.cardPhysical).toLocaleString('ar-SA')}
                      </td>
                      <td className="p-3 text-sm text-red-600 font-medium">
                        {Number(r.deficit) > 0 ? `${Number(r.deficit).toLocaleString('ar-SA')} ر.س` : '-'}
                      </td>
                      <td className="p-3 text-sm text-green-600 font-medium">
                        {Number(r.surplus) > 0 ? `${Number(r.surplus).toLocaleString('ar-SA')} ر.س` : '-'}
                      </td>
                      <td className="p-3">
                        <span className={`badge ${r.isBalanced ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {r.isBalanced ? 'متوازنة' : 'غير متوازنة'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!data.reconciliations || data.reconciliations.length === 0) && (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-surface-400">
                        <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <p>لا توجد تسويات في هذه الفترة</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="card p-12 text-center text-surface-400">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">لا توجد بيانات تقارير متاحة</p>
        </div>
      )}
    </div>
  );
}
