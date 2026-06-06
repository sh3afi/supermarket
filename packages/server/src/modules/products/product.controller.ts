import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';

export class ProductController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try { res.json(await ProductService.list(req.query as any)); } catch (err) { next(err); }
  }

  static async getByBarcode(req: Request, res: Response, next: NextFunction) {
    try { res.json(await ProductService.getByBarcode(req.params.barcode)); } catch (err) { next(err); }
  }

  static async createTransaction(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProductService.createTransaction(req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  }
}
