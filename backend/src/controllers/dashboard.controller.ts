import { Request, Response, NextFunction } from 'express';
import { getDashboardStats } from '../domain/use-cases/dashboard/getDashboardStats.usecase';

export class DashboardController {
  getStats = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await getDashboardStats();
      res.json({ status: true, data: stats });
    } catch (error) {
      next(error);
    }
  };
}
