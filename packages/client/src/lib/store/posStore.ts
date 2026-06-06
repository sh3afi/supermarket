import { create } from 'zustand';

interface CartItem {
  id: number;
  barcode: string;
  nameAr: string;
  price: number;
  quantity: number;
  unit?: string;
}

interface POSState {
  cart: CartItem[];
  shiftOpen: boolean;
  currentShiftId: number | null;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, qty: number) => void;
  clearCart: () => void;
  setShiftOpen: (open: boolean) => void;
  setCurrentShiftId: (id: number | null) => void;
}

export const usePOSStore = create<POSState>((set) => ({
  cart: [],
  shiftOpen: false,
  currentShiftId: null,
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((i) => i.id === item.id);
      if (existing) {
        return {
          cart: state.cart.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i,
          ),
        };
      }
      return { cart: [...state.cart, item] };
    }),
  removeFromCart: (id) =>
    set((state) => ({ cart: state.cart.filter((i) => i.id !== id) })),
  updateQuantity: (id, qty) =>
    set((state) => ({
      cart: qty <= 0
        ? state.cart.filter((i) => i.id !== id)
        : state.cart.map((i) => (i.id === id ? { ...i, quantity: qty } : i)),
    })),
  clearCart: () => set({ cart: [] }),
  setShiftOpen: (open) => set({ shiftOpen: open }),
  setCurrentShiftId: (id) => set({ currentShiftId: id }),
}));
