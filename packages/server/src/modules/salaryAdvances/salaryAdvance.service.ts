import { prisma } from '../../utils/prisma';
import { getPaginationParams, paginateResponse } from '../../utils/pagination';

export class SalaryAdvanceService {
  static async list(query: { employeeId?: number; status?: string; page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = {};
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      prisma.salaryAdvance.findMany({
        where,
        skip,
        take,
        include: {
          employee: { include: { user: { select: { id: true, fullName: true } } } },
          issuedBy: { select: { id: true, fullName: true } },
          payroll: { select: { id: true, month: true, year: true } },
        },
        orderBy: { date: 'desc' },
      }),
      prisma.salaryAdvance.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async getById(id: number) {
    const advance = await prisma.salaryAdvance.findUnique({
      where: { id },
      include: {
        employee: { include: { user: { select: { id: true, fullName: true } } } },
        issuedBy: { select: { id: true, fullName: true } },
        payroll: { select: { id: true, month: true, year: true } },
      },
    });
    if (!advance) throw Object.assign(new Error('السلفة غير موجودة'), { statusCode: 404 });
    return advance;
  }

  static async create(data: { employeeId: number; amount: number; date?: string; reason?: string }, issuedById: number) {
    const employee = await prisma.employee.findUnique({ where: { id: data.employeeId } });
    if (!employee) throw Object.assign(new Error('الموظف غير موجود'), { statusCode: 404 });

    return prisma.salaryAdvance.create({
      data: {
        employeeId: data.employeeId,
        amount: data.amount,
        date: data.date ? new Date(data.date) : new Date(),
        issuedById,
        reason: data.reason,
        status: 'PENDING',
      },
      include: {
        employee: { include: { user: { select: { id: true, fullName: true } } } },
        issuedBy: { select: { id: true, fullName: true } },
      },
    });
  }

  static async delete(id: number) {
    const advance = await prisma.salaryAdvance.findUnique({ where: { id } });
    if (!advance) throw Object.assign(new Error('السلفة غير موجودة'), { statusCode: 404 });
    if (advance.status === 'DEDUCTED') {
      throw Object.assign(new Error('لا يمكن حذف سلفة تم خصمها من الراتب'), { statusCode: 400 });
    }
    await prisma.salaryAdvance.delete({ where: { id } });
    return { message: 'تم حذف السلفة بنجاح' };
  }

  static async getEmployeeAdvances(employeeId: number) {
    return prisma.salaryAdvance.findMany({
      where: { employeeId },
      orderBy: { date: 'desc' },
    });
  }
}
