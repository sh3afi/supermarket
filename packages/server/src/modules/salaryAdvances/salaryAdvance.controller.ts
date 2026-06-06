import { Request, Response, NextFunction } from 'express';
import { SalaryAdvanceService } from './salaryAdvance.service';

export class SalaryAdvanceController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try { res.json(await SalaryAdvanceService.list(req.query as any)); } catch (err) { next(err); }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try { res.json(await SalaryAdvanceService.getById(Number(req.params.id))); } catch (err) { next(err); }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SalaryAdvanceService.create(req.body, req.user!.userId);
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try { res.json(await SalaryAdvanceService.delete(Number(req.params.id))); } catch (err) { next(err); }
  }

  static async getByEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SalaryAdvanceService.getEmployeeAdvances(Number(req.params.employeeId));
      res.json(result);
    } catch (err) { next(err); }
  }
}
