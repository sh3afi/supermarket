import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from './attendance.service';

export class AttendanceController {
  static async clock(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AttendanceService.clock({ ...req.body, userId: req.user!.userId });
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AttendanceService.list(req.query as any);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async getTodayLog(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await AttendanceService.getTodayLog());
    } catch (err) { next(err); }
  }
}
