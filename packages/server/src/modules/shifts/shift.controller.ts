import { Request, Response, NextFunction } from 'express';
import { ShiftService } from './shift.service';

export class ShiftController {
  static async listShifts(_req: Request, res: Response, next: NextFunction) {
    try { res.json(await ShiftService.listShifts()); } catch (err) { next(err); }
  }

  static async createShift(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json(await ShiftService.createShift(req.body)); } catch (err) { next(err); }
  }

  static async assign(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json(await ShiftService.assign(req.body)); } catch (err) { next(err); }
  }

  static async getAssignments(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.query.userId ? Number(req.query.userId) : undefined;
      res.json(await ShiftService.getAssignments(userId));
    } catch (err) { next(err); }
  }

  static async removeAssignment(req: Request, res: Response, next: NextFunction) {
    try { res.json(await ShiftService.removeAssignment(Number(req.params.id))); } catch (err) { next(err); }
  }
}
