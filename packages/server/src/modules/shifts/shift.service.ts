import { prisma } from '../../utils/prisma';

export class ShiftService {
  static async listShifts() {
    return prisma.shift.findMany({ orderBy: { startTime: 'asc' } });
  }

  static async createShift(data: { name: string; nameAr: string; startTime: string; endTime: string; lateGrace?: number }) {
    return prisma.shift.create({ data });
  }

  static async assign(data: { userId: number; shiftId: number; startDate: string; endDate?: string }) {
    const shift = await prisma.shift.findUnique({ where: { id: data.shiftId } });
    if (!shift) throw Object.assign(new Error('الوردية غير موجودة'), { statusCode: 404 });
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) throw Object.assign(new Error('المستخدم غير موجود'), { statusCode: 404 });

    return prisma.shiftAssignment.create({
      data: {
        userId: data.userId,
        shiftId: data.shiftId,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
      include: { shift: true, user: { select: { id: true, fullName: true } } },
    });
  }

  static async getAssignments(userId?: number) {
    const where = userId ? { userId } : {};
    return prisma.shiftAssignment.findMany({
      where,
      include: { shift: true, user: { select: { id: true, fullName: true } } },
      orderBy: { startDate: 'desc' },
    });
  }

  static async removeAssignment(id: number) {
    await prisma.shiftAssignment.delete({ where: { id } });
    return { message: 'تم إلغاء تعيين الوردية' };
  }
}
