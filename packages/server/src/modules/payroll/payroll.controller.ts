import { Request, Response, NextFunction } from 'express';
import { PayrollService } from './payroll.service';

export class PayrollController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try { res.json(await PayrollService.list(req.query as any)); } catch (err) { next(err); }
  }

  static async generate(req: Request, res: Response, next: NextFunction) {
    try {
      const { employeeId, month, year } = req.body;
      const result = await PayrollService.generate(employeeId, month, year);
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async approve(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await PayrollService.approve(Number(req.params.id));
      res.json(result);
    } catch (err) { next(err); }
  }
}
