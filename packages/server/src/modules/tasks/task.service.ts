import { prisma } from '../../utils/prisma';
import { getPaginationParams, paginateResponse } from '../../utils/pagination';

export class TaskService {
  static async list(query: { status?: string; userId?: number; page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.userId) {
      where.assignments = { some: { userId: query.userId } };
    }

    const [data, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take,
        include: {
          createdBy: { select: { id: true, fullName: true } },
          assignments: { include: { user: { select: { id: true, fullName: true } } } },
          recurrence: true,
        },
        orderBy: [{ priority: 'asc' }, { dueDate: 'asc' }],
      }),
      prisma.task.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async getById(id: number) {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, fullName: true } },
        assignments: { include: { user: { select: { id: true, fullName: true } } } },
        recurrence: true,
      },
    });
    if (!task) throw Object.assign(new Error('المهمة غير موجودة'), { statusCode: 404 });
    return task;
  }

  static async create(data: {
    title: string; description?: string; priority: string; dueDate?: string;
    assigneeIds: number[]; createdById: number;
    isRecurring?: boolean; recurrence?: { frequency: string; interval: number; daysOfWeek?: string; endsAt?: string };
  }) {
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        createdById: data.createdById,
        isRecurring: data.isRecurring ?? false,
        assignments: {
          create: data.assigneeIds.map(userId => ({ userId })),
        },
        ...(data.recurrence && {
          recurrence: {
            create: {
              frequency: data.recurrence.frequency,
              interval: data.recurrence.interval,
              daysOfWeek: data.recurrence.daysOfWeek,
              nextOccurrence: data.dueDate ? new Date(data.dueDate) : null,
              endsAt: data.recurrence.endsAt ? new Date(data.recurrence.endsAt) : null,
            },
          },
        }),
      },
      include: {
        createdBy: { select: { id: true, fullName: true } },
        assignments: { include: { user: { select: { id: true, fullName: true } } } },
        recurrence: true,
      },
    });

    // Create notifications for assignees
    await prisma.notification.createMany({
      data: data.assigneeIds.map(userId => ({
        userId,
        taskId: task.id,
        type: 'TASK_ASSIGNED',
        title: 'مهمة جديدة',
        body: `تم تعيين مهمة "${task.title}" لك`,
      })),
    });

    return task;
  }

  static async updateStatus(id: number, userId: number, status: string) {
    const task = await prisma.task.findUnique({
      where: { id },
      include: { assignments: true },
    });
    if (!task) throw Object.assign(new Error('المهمة غير موجودة'), { statusCode: 404 });

    const isAssignee = task.assignments.some(a => a.userId === userId);
    if (!isAssignee && task.createdById !== userId) {
      throw Object.assign(new Error('لا تملك صلاحية تحديث هذه المهمة'), { statusCode: 403 });
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        status: status as any,
        ...(status === 'COMPLETED' && {
          assignments: {
            updateMany: {
              where: { taskId: id, userId },
              data: { completedAt: new Date() },
            },
          },
        }),
      },
      include: {
        createdBy: { select: { id: true, fullName: true } },
        assignments: { include: { user: { select: { id: true, fullName: true } } } },
      },
    });

    return updated;
  }

  static async update(id: number, data: any) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw Object.assign(new Error('المهمة غير موجودة'), { statusCode: 404 });

    return prisma.task.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, fullName: true } },
        assignments: { include: { user: { select: { id: true, fullName: true } } } },
      },
    });
  }

  static async delete(id: number) {
    await prisma.task.delete({ where: { id } });
    return { message: 'تم حذف المهمة' };
  }
}
