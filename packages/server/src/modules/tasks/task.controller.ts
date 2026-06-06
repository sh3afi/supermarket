import { Request, Response, NextFunction } from 'express';
import { TaskService } from './task.service';

export class TaskController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try { res.json(await TaskService.list(req.query as any)); } catch (err) { next(err); }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try { res.json(await TaskService.getById(Number(req.params.id))); } catch (err) { next(err); }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await TaskService.create({ ...req.body, createdById: req.user!.userId });
      res.status(201).json(result);
    } catch (err) { next(err); }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await TaskService.updateStatus(Number(req.params.id), req.user!.userId, req.body.status);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await TaskService.update(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) { next(err); }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try { res.json(await TaskService.delete(Number(req.params.id))); } catch (err) { next(err); }
  }
}
