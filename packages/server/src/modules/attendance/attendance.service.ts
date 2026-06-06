import { prisma } from '../../utils/prisma';
import { getPaginationParams, paginateResponse } from '../../utils/pagination';

export class AttendanceService {
  static async clock(data: {
    userId: number; type: string; latitude?: number; longitude?: number; isOfflineSync?: boolean;
  }) {
    const record = await prisma.attendance.create({
      data: {
        userId: data.userId,
        type: data.type as any,
        latitude: data.latitude,
        longitude: data.longitude,
        isOfflineSync: data.isOfflineSync ?? false,
      },
      include: { user: { select: { fullName: true } } },
    });
    return record;
  }

  static async list(query: { userId?: number; from?: string; to?: string; page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = {};
    if (query.userId) where.userId = query.userId;
    if (query.from || query.to) {
      where.timestamp = {};
      if (query.from) where.timestamp.gte = new Date(query.from);
      if (query.to) where.timestamp.lte = new Date(query.to);
    }

    const [data, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        skip,
        take,
        include: { user: { select: { fullName: true } } },
        orderBy: { timestamp: 'desc' },
      }),
      prisma.attendance.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async getTodayLog() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const records = await prisma.attendance.findMany({
      where: { timestamp: { gte: today, lt: tomorrow } },
      include: { user: { select: { fullName: true, role: true } } },
      orderBy: { timestamp: 'desc' },
    });
    return records;
  }
}
