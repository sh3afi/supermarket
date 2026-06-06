import { prisma } from '../../utils/prisma';
import { getPaginationParams, paginateResponse } from '../../utils/pagination';

export class ProductService {
  static async list(query: { search?: string; page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { isActive: true };
    if (query.search) {
      where.OR = [
        { nameAr: { contains: query.search, mode: 'insensitive' } },
        { barcode: { contains: query.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take, orderBy: { nameAr: 'asc' } }),
      prisma.product.count({ where }),
    ]);

    return paginateResponse(data, total, page, limit);
  }

  static async getByBarcode(barcode: string) {
    const product = await prisma.product.findUnique({ where: { barcode } });
    if (!product) throw Object.assign(new Error('المنتج غير موجود'), { statusCode: 404 });
    return product;
  }

  static async createTransaction(data: {
    cashierShiftId: number; type: string; amount: number; paymentMethod: string; referenceId?: string;
  }) {
    return prisma.cashTransaction.create({ data });
  }
}
