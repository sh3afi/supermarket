import { prisma } from '../../utils/prisma';

export class CashDropService {
  static async create(data: { cashierShiftId: number; amount: number; reason: string; supervisorId: number }) {
    const shift = await prisma.cashierShift.findUnique({
      where: { id: data.cashierShiftId },
    });
    if (!shift || shift.status !== 'OPEN') {
      throw Object.assign(new Error('الوردية غير موجودة أو غير مفتوحة'), { statusCode: 400 });
    }

    const drop = await prisma.cashDrop.create({
      data: {
        cashierShiftId: data.cashierShiftId,
        amount: data.amount,
        supervisorId: data.supervisorId,
        reason: data.reason,
      },
      include: {
        cashierShift: { include: { user: { select: { fullName: true } } } },
        supervisor: { select: { fullName: true } },
      },
    });

    // Record as transaction
    await prisma.cashTransaction.create({
      data: {
        cashierShiftId: data.cashierShiftId,
        type: 'DROP',
        amount: data.amount,
        paymentMethod: 'CASH',
        referenceId: `DROP-${drop.id}`,
      },
    });

    return drop;
  }

  static async getByShiftId(cashierShiftId: number) {
    return prisma.cashDrop.findMany({
      where: { cashierShiftId },
      include: { supervisor: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
