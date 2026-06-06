export interface CashierShiftData {
  id: number;
  userId: number;
  startingFloat: number;
  status: string;
  openedAt: string;
  closedAt?: string;
  declaredCash?: number;
  declaredCard?: number;
  expectedCash?: number;
  expectedCard?: number;
  cashDiff?: number;
  cardDiff?: number;
  supervisorNote?: string;
  user: {
    id: number;
    fullName: string;
  };
}

export interface CashierShiftOpenInput {
  startingFloat: number;
}

export interface CashierShiftCloseInput {
  declaredCash: number;
  declaredCard: number;
  supervisorNote?: string;
}

export interface CashDropInput {
  cashierShiftId: number;
  amount: number;
  reason: string;
}

export interface ReconciliationData {
  id: number;
  cashierShiftId: number;
  cashSystem: number;
  cashPhysical: number;
  cardSystem: number;
  cardPhysical: number;
  deficit: number;
  surplus: number;
  isBalanced: boolean;
  reconciledAt: string;
}

export interface CashTransactionData {
  id: number;
  cashierShiftId: number;
  type: string;
  amount: number;
  paymentMethod: string;
  referenceId?: string;
  createdAt: string;
}
