import { prisma } from '../../utils/prisma';

export class ReconciliationService {
  static async getByShiftId(shiftId: number) {
    return prisma.reconciliation.findUnique({
      where: { cashierShiftId: shiftId },
      include: {
        cashierShift: {
          include: { user: { select: { fullName: true } } },
        },
      },
    });
  }

  static async getDeficitSurplusReport(from?: string, to?: string) {
    const where: any = {};
    if (from || to) {
      where.reconciledAt = {};
      if (from) where.reconciledAt.gte = new Date(from);
      if (to) where.reconciledAt.lte = new Date(to);
    }

    const reconciliations = await prisma.reconciliation.findMany({
      where,
      include: {
        cashierShift: {
          include: { user: { select: { fullName: true } } },
        },
      },
      orderBy: { reconciledAt: 'desc' },
    });

    const totalDeficit = reconciliations.reduce((sum, r) => sum + Number(r.deficit), 0);
    const totalSurplus = reconciliations.reduce((sum, r) => sum + Number(r.surplus), 0);

    return {
      reconciliations,
      summary: {
        totalDeficit,
        totalSurplus,
        totalShifts: reconciliations.length,
        balancedShifts: reconciliations.filter(r => r.isBalanced).length,
        unbalancedShifts: reconciliations.filter(r => !r.isBalanced).length,
      },
    };
  }
}
