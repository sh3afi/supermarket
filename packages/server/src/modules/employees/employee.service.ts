import { prisma } from '../../utils/prisma';
import { hashPassword } from '../../utils/password';
import { getPaginationParams, paginateResponse, PaginationParams } from '../../utils/pagination';

export class EmployeeService {
  static async list(query: PaginationParams & { search?: string; role?: string }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = {};
    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { employee: { nationalId: { contains: query.search } } },
      ];
    }
    if (query.role) where.role = query.role;

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        include: { employee: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async getById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { employee: true },
    });
    if (!user) throw Object.assign(new Error('الموظف غير موجود'), { statusCode: 404 });
    return user;
  }

  static async create(data: {
    email: string; password: string; fullName: string; phone?: string;
    role: string; nationalId: string; jobTitle: string; basicSalary: number;
    hireDate: string; address?: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw Object.assign(new Error('البريد الإلكتروني مستخدم بالفعل'), { statusCode: 409 });

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phone: data.phone,
        role: data.role as any,
        employee: {
          create: {
            nationalId: data.nationalId,
            jobTitle: data.jobTitle,
            basicSalary: data.basicSalary,
            hireDate: new Date(data.hireDate),
            address: data.address,
          },
        },
      },
      include: { employee: true },
    });
    return user;
  }

  static async update(id: number, data: any) {
    const user = await prisma.user.findUnique({ where: { id }, include: { employee: true } });
    if (!user) throw Object.assign(new Error('الموظف غير موجود'), { statusCode: 404 });

    const { nationalId, jobTitle, basicSalary, address, ...userData } = data;

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...userData,
        employee: {
          update: {
            ...(nationalId && { nationalId }),
            ...(jobTitle && { jobTitle }),
            ...(basicSalary && { basicSalary }),
            ...(address !== undefined && { address }),
          },
        },
      },
      include: { employee: true },
    });
    return updated;
  }

  static async delete(id: number) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw Object.assign(new Error('الموظف غير موجود'), { statusCode: 404 });
    await prisma.user.delete({ where: { id } });
    return { message: 'تم حذف الموظف بنجاح' };
  }
}
