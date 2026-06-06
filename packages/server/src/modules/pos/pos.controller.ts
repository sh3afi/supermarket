import { Request, Response, NextFunction } from 'express';
import { CashierShiftService } from './cashierShift.service';
import { ReconciliationService } from './reconciliation.service';
import { CashDropService } from './cashDrop.service';

export class POSController {
  // ─── Cashier Shift ───
  static async openShift(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CashierShiftService.open(req.user!.userId, req.body.startingFloat);
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async closeShift(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CashierShiftService.close(
        Number(req.params.id), req.user!.userId, req.body,
      );
      res.json(result);
    } catch (err) { next(err); }
  }

  static async getCurrentShift(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CashierShiftService.getCurrentShift(req.user!.userId);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.query.userId ? Number(req.query.userId) : undefined;
      res.json(await CashierShiftService.getHistory(userId));
    } catch (err) { next(err); }
  }

  // ─── Reconciliation ───
  static async getReconciliation(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ReconciliationService.getByShiftId(Number(req.params.shiftId));
      res.json(result);
    } catch (err) { next(err); }
  }

  static async getDeficitSurplusReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { from, to } = req.query as any;
      res.json(await ReconciliationService.getDeficitSurplusReport(from, to));
    } catch (err) { next(err); }
  }

  // ─── Cash Drop ───
  static async createCashDrop(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CashDropService.create({
        ...req.body,
        supervisorId: req.user!.userId,
      });
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async getCashDrops(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await CashDropService.getByShiftId(Number(req.params.shiftId)));
    } catch (err) { next(err); }
  }
}
