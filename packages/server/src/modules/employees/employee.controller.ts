import { Request, Response, NextFunction } from 'express';
import { EmployeeService } from './employee.service';

export class EmployeeController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmployeeService.list(req.query as any);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmployeeService.getById(Number(req.params.id));
      res.json(result);
    } catch (err) { next(err); }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmployeeService.create(req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmployeeService.update(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmployeeService.delete(Number(req.params.id));
      res.json(result);
    } catch (err) { next(err); }
  }
}
