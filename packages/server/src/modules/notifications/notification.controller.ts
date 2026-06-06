import { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notification.service';

export class NotificationController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const unreadOnly = req.query.unreadOnly === 'true';
      res.json(await NotificationService.list(req.user!.userId, unreadOnly));
    } catch (err) { next(err); }
  }

  static async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAsRead(Number(req.params.id), req.user!.userId);
      res.json({ message: 'تم تحديث الإشعار' });
    } catch (err) { next(err); }
  }

  static async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllAsRead(req.user!.userId);
      res.json({ message: 'تم تحديد الكل كمقروء' });
    } catch (err) { next(err); }
  }

  static async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await NotificationService.getUnreadCount(req.user!.userId);
      res.json({ count });
    } catch (err) { next(err); }
  }
}
