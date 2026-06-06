import { prisma } from '../../utils/prisma';
import { getPaginationParams, paginateResponse } from '../../utils/pagination';

export class PayrollService {
  static async list(query: { employeeId?: number; month?: number; year?: number; status?: string; page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = {};
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.month) where.month = query.month;
    if (query.year) where.year = query.year;
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      prisma.payroll.findMany({
        where,
        skip,
        take,
        include: {
          employee: { include: { user: { select: { fullName: true } } } },
          deductions: true,
          salaryAdvances: { include: { issuedBy: { select: { fullName: true } } } },
        },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
      }),
      prisma.payroll.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async generate(employeeId: number, month: number, year: number) {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: { user: true },
    });
    if (!employee) throw Object.assign(new Error('الموظف غير موجود'), { statusCode: 404 });

    const existing = await prisma.payroll.findFirst({
      where: { employeeId, month, year },
    });
    if (existing) throw Object.assign(new Error('تم إنشاء كشف الراتب لهذا الشهر مسبقاً'), { statusCode: 409 });

    // Calculate attendance stats for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const attendances = await prisma.attendance.findMany({
      where: {
        userId: employee.userId,
        timestamp: { gte: startDate, lte: endDate },
      },
      orderBy: { timestamp: 'asc' },
    });

    const clockIns = attendances.filter(a => a.type === 'CLOCK_IN');
    const clockOuts = attendances.filter(a => a.type === 'CLOCK_OUT');

    // Simple calculation: base salary / 30 * working days
    const workingDays = clockIns.length;
    const dailyRate = Number(employee.basicSalary) / 30;
    const absences = Math.max(0, 26 - workingDays); // Assuming 26 working days max
    const absenceDeductions = absences * dailyRate;

    // ─── Fetch pending salary advances ───
    const pendingAdvances = await prisma.salaryAdvance.findMany({
      where: { employeeId, status: 'PENDING' },
    });
    const totalAdvances = pendingAdvances.reduce((sum, a) => sum + a.amount, 0);

    const baseSalary = Number(employee.basicSalary);
    const totalDeductions = absenceDeductions + totalAdvances;
    const netSalary = baseSalary - totalDeductions;

    // Build deduction records
    const deductionRecords: any[] = [];
    if (absences > 0) {
      deductionRecords.push({
        type: 'ABSENCE',
        amount: absenceDeductions,
        reason: `غياب ${absences} يوم/أيام`,
      });
    }
    for (const adv of pendingAdvances) {
      deductionRecords.push({
        type: 'LOAN',
        amount: adv.amount,
        reason: `سلفة راتب - ${adv.reason || 'بدون سبب'} - ${new Date(adv.date).toLocaleDateString('ar-SA')}`,
      });
    }

    const payroll = await prisma.payroll.create({
      data: {
        employeeId,
        month,
        year,
        baseSalary,
        totalDeductions,
        totalBonuses: 0,
        overtimeAmount: 0,
        netSalary: Math.max(0, netSalary),
        status: 'PENDING',
        deductions: { create: deductionRecords },
        salaryAdvances: {
          connect: pendingAdvances.map(a => ({ id: a.id })),
        },
      },
      include: {
        deductions: true,
        salaryAdvances: {
          include: { issuedBy: { select: { fullName: true } } },
        },
        employee: { include: { user: { select: { fullName: true } } } },
      },
    });

    // Mark pending advances as DEDUCTED
    if (pendingAdvances.length > 0) {
      await prisma.salaryAdvance.updateMany({
        where: { id: { in: pendingAdvances.map(a => a.id) } },
        data: { status: 'DEDUCTED', payrollId: payroll.id },
      });
    }

    return payroll;
  }

  static async approve(id: number) {
    const payroll = await prisma.payroll.findUnique({ where: { id } });
    if (!payroll) throw Object.assign(new Error('كشف الراتب غير موجود'), { statusCode: 404 });

    return prisma.payroll.update({
      where: { id },
      data: { status: 'PAID', paidAt: new Date() },
    });
  }
}
