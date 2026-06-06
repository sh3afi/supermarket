import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ShoppingCart, Search, Plus, Minus, Trash2,
  DollarSign, CreditCard, LogOut, Shield, Barcode,
} from 'lucide-react';
import api from '../../lib/axios';
import { usePOSStore } from '../../lib/store/posStore';
import { usePermissions } from '../../hooks/usePermissions';
import { ShiftOpeningDialog } from './ShiftOpeningDialog';
import { ShiftClosingDialog } from './ShiftClosingDialog';
import { CashDropDialog } from './CashDropDialog';
import toast from 'react-hot-toast';

export default function POSPage() {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, shiftOpen, currentShiftId, setShiftOpen, setCurrentShiftId } = usePOSStore();

  const [barcode, setBarcode] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showShiftOpen, setShowShiftOpen] = useState(false);
  const [showShiftClose, setShowShiftClose] = useState(false);
  const [showCashDrop, setShowCashDrop] = useState(false);

  // Check for open shift on mount
  const { data: currentShift } = useQuery({
    queryKey: ['current-shift'],
    queryFn: async () => {
      try {
        const res = await api.get('/pos/shift/current');
        return res.data;
      } catch { return null; }
    },
    retry: false,
  });

  useEffect(() => {
    if (currentShift) {
      setShiftOpen(true);
      setCurrentShiftId(currentShift.id);
    }
  }, [currentShift]);

  // Products query
  const { data: products = [] } = useQuery({
    queryKey: ['products-pos'],
    queryFn: async () => {
      const res = await api.get('/products?limit=200');
      return res.data?.data || [];
    },
  });

  const addProductToCart = useCallback((product: any) => {
    addToCart({
      id: product.id,
      barcode: product.barcode,
      nameAr: product.nameAr,
      price: Number(product.price),
      quantity: 1,
    });
    playBeep();
  }, [addToCart]);

  const playBeep = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800;
      osc.type = 'sine';
      gain.gain.value = 0.1;
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {}
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p: any) => p.barcode === barcode);
    if (product) {
      addProductToCart(product);
      setBarcode('');
    } else {
      toast.error('المنتج غير موجود');
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const recordSale = useMutation({
    mutationFn: async (method: string) => {
      const itemStr = JSON.stringify(cart);
      for (const item of cart) {
        await api.post('/products/transactions', {
          cashierShiftId: currentShiftId,
          type: 'SALE',
          amount: item.price * item.quantity,
          paymentMethod: method,
          referenceId: `SALE-${Date.now()}`,
        });
      }
    },
    onSuccess: () => {
      toast.success('تمت الفاتورة بنجاح');
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['current-shift'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'حدث خطأ أثناء تسجيل الفاتورة');
    },
  });

  const filteredProducts = Array.isArray(products)
    ? products.filter((p: any) =>
        p.nameAr.includes(searchTerm) || p.barcode.includes(searchTerm)
      ).slice(0, 20)
    : [];

  // If no shift is open, show the open-shift prompt
  if (!shiftOpen) {
    return (
      <>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-primary-100 mb-6">
              <ShoppingCart className="h-12 w-12 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-surface-900 mb-2">ليس لديك وردية مفتوحة</h2>
            <p className="text-surface-500 mb-6">يرجى فتح وردية جديدة لبدء البيع</p>
            <button
              onClick={() => setShowShiftOpen(true)}
              className="btn-primary text-xl px-12 py-5"
            >
              فتح وردية جديدة
            </button>
          </div>
        </div>
        {showShiftOpen && <ShiftOpeningDialog onClose={() => setShowShiftOpen(false)} />}
      </>
    );
  }

  return (
    <div className="h-full flex">
      {/* Left Panel — Products */}
      <div className="flex-1 flex flex-col p-4 overflow-hidden">
        <form onSubmit={handleBarcodeSubmit} className="mb-4">
          <div className="relative">
            <Barcode className="absolute right-4 top-1/2 -translate-y-1/2 h-6 w-6 text-surface-400" />
            <input
              type="text"
              className="input h-14 text-lg pr-12 pl-4 font-mono"
              placeholder="مسح الباركود..."
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              autoFocus
              dir="ltr"
            />
          </div>
        </form>

        <div className="relative mb-4">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" />
          <input
            type="text"
            className="input pr-12"
            placeholder="بحث عن منتج..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {filteredProducts.map((product: any) => (
              <button
                key={product.id}
                onClick={() => addProductToCart(product)}
                className="card p-4 hover:border-primary-300 hover:shadow-md transition-all text-right active:scale-95"
              >
                <p className="font-medium text-surface-900 text-sm line-clamp-2">{product.nameAr}</p>
                <p className="text-xs text-surface-400 mt-1">{product.unit}</p>
                <p className="text-lg font-bold text-primary-600 mt-2">
                  {new Intl.NumberFormat('ar-SA').format(Number(product.price))} ر.س
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Cart */}
      <div className="w-96 bg-white border-r border-surface-200 flex flex-col">
        <div className="p-4 border-b border-surface-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-surface-900">الفاتورة الحالية</h3>
            <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-700 font-medium">
              تفريغ
            </button>
          </div>
          <p className="text-xs text-surface-400">{cart.length} صنف</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {cart.length === 0 ? (
            <div className="text-center py-12 text-surface-400">
              <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">الفاتورة فارغة</p>
              <p className="text-xs mt-1">امسح الباركود أو اختر المنتجات</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 truncate">{item.nameAr}</p>
                  <p className="text-xs text-surface-400">{item.price} ر.س / {item.unit || 'قطعة'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="btn-ghost p-1.5 h-9 w-9"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-lg font-bold text-surface-900 w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="btn-ghost p-1.5 h-9 w-9"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm font-bold text-surface-900 w-20 text-left">
                  {new Intl.NumberFormat('ar-SA').format(item.price * item.quantity)} ر.س
                </p>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="btn-ghost p-1.5 h-9 w-9 text-red-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-surface-200 bg-surface-50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-surface-600">الإجمالي</span>
            <span className="text-2xl font-bold text-surface-900">
              {new Intl.NumberFormat('ar-SA').format(total)} ر.س
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => recordSale.mutate('CASH')}
              className="btn-primary text-lg py-4"
              disabled={cart.length === 0}
            >
              <DollarSign className="h-5 w-5" />
              نقداً
            </button>
            <button
              onClick={() => recordSale.mutate('CARD')}
              className="btn-secondary text-lg py-4 bg-blue-50 border-blue-200 hover:bg-blue-100"
              disabled={cart.length === 0}
            >
              <CreditCard className="h-5 w-5" />
              بطاقة
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-surface-200">
            {can('pos.cashdrop.create') && (
              <button
                onClick={() => setShowCashDrop(true)}
                className="btn-ghost text-sm py-3 border border-surface-200"
              >
                <Shield className="h-4 w-4" />
                سحب صامت
              </button>
            )}
            <button
              onClick={() => setShowShiftClose(true)}
              className="btn-ghost text-sm py-3 border border-surface-200 text-red-600"
            >
              <LogOut className="h-4 w-4" />
              إنهاء الوردية
            </button>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      {showShiftOpen && <ShiftOpeningDialog onClose={() => setShowShiftOpen(false)} />}
      {showShiftClose && currentShiftId && (
        <ShiftClosingDialog shiftId={currentShiftId} onClose={() => setShowShiftClose(false)} />
      )}
      {showCashDrop && <CashDropDialog onClose={() => setShowCashDrop(false)} />}
    </div>
  );
}
