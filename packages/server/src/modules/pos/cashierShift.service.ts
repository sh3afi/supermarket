import { prisma } from '../../utils/prisma';

export class CashierShiftService {
  static async open(userId: number, startingFloat: number) {
    // Check for open shift
    const openShift = await prisma.cashierShift.findFirst({
      where: { userId, status: 'OPEN' },
    });
    if (openShift) {
      throw Object.assign(new Error('لديك وردية مفتوحة حالياً. يرجى إقفالها أولاً'), { statusCode: 400 });
    }

    return prisma.cashierShift.create({
      data: { userId, startingFloat, status: 'OPEN' },
      include: { user: { select: { fullName: true } } },
    });
  }

  static async close(shiftId: number, userId: number, data: { declaredCash: number; declaredCard: number; supervisorNote?: string }) {
    const shift = await prisma.cashierShift.findFirst({
      where: { id: shiftId, userId, status: 'OPEN' },
      include: { transactions: true, cashDrops: true },
    });
    if (!shift) throw Object.assign(new Error('الوردية غير موجودة أو مغلقة بالفعل'), { statusCode: 404 });

    // Calculate expected amounts
    const totalSalesCash = shift.transactions
      .filter(t => t.type === 'SALE' && t.paymentMethod === 'CASH')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalSalesCard = shift.transactions
      .filter(t => t.type === 'SALE' && t.paymentMethod === 'CARD')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalRefundsCash = shift.transactions
      .filter(t => t.type === 'REFUND' && t.paymentMethod === 'CASH')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalRefundsCard = shift.transactions
      .filter(t => t.type === 'REFUND' && t.paymentMethod === 'CARD')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalDrops = shift.cashDrops.reduce((sum, d) => sum + Number(d.amount), 0);

    const expectedCash = Number(shift.startingFloat) + totalSalesCash - totalRefundsCash - totalDrops;
    const expectedCard = totalSalesCard - totalRefundsCard;
    const cashDiff = data.declaredCash - expectedCash;
    const cardDiff = data.declaredCard - expectedCard;

    const updated = await prisma.cashierShift.update({
      where: { id: shiftId },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        declaredCash: data.declaredCash,
        declaredCard: data.declaredCard,
        expectedCash,
        expectedCard,
        cashDiff,
        cardDiff,
        supervisorNote: data.supervisorNote,
        reconciliation: {
          create: {
            cashSystem: expectedCash,
            cashPhysical: data.declaredCash,
            cardSystem: expectedCard,
            cardPhysical: data.declaredCard,
            deficit: cashDiff < 0 ? Math.abs(cashDiff) : 0,
            surplus: cashDiff > 0 ? cashDiff : 0,
            isBalanced: cashDiff === 0 && cardDiff === 0,
            reconciledAt: new Date(),
            reconciledBy: userId,
          },
        },
      },
      include: { reconciliation: true, user: { select: { fullName: true } } },
    });

    return updated;
  }

  static async getCurrentShift(userId: number) {
    return prisma.cashierShift.findFirst({
      where: { userId, status: 'OPEN' },
      include: { transactions: true, cashDrops: true, reconciliation: true },
    });
  }

  static async getHistory(userId?: number) {
    const where = userId ? { userId } : {};
    return prisma.cashierShift.findMany({
      where,
      include: { user: { select: { fullName: true } }, reconciliation: true },
      orderBy: { openedAt: 'desc' },
      take: 50,
    });
  }
}
