import Dexie, { type Table } from 'dexie';

interface OfflineProduct {
  id?: number;
  barcode: string;
  name: string;
  nameAr: string;
  price: number;
  stock: number;
  unit: string;
}

interface OfflineTransaction {
  id?: number;
  cashierShiftId: number;
  type: string;
  amount: number;
  paymentMethod: string;
  items: string;
  synced: boolean;
  createdAt: string;
}

interface OfflineClockEvent {
  id?: number;
  type: string;
  latitude?: number;
  longitude?: number;
  synced: boolean;
  createdAt: string;
}

class SupermarketDB extends Dexie {
  products!: Table<OfflineProduct, number>;
  transactions!: Table<OfflineTransaction, number>;
  clockEvents!: Table<OfflineClockEvent, number>;

  constructor() {
    super('supermarket-offline');
    this.version(1).stores({
      products: '++id, barcode, nameAr',
      transactions: '++id, cashierShiftId, synced',
      clockEvents: '++id, synced',
    });
  }
}

export const db = new SupermarketDB();
