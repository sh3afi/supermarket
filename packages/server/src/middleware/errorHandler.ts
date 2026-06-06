import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('❌ Server error:', err);
  const message = err.message || 'حدث خطأ غير متوقع';
  const status = (err as any).statusCode || 500;
  res.status(status).json({ message });
}
