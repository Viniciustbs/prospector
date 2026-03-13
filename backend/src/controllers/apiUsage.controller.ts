import { Request, Response, NextFunction } from 'express';
import { getApiCostReport } from '../domain/use-cases/dashboard/getApiCostReport.usecase';

export class ApiUsageController {
  getCostReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const now = new Date();
      const year = Number(req.query.year) || now.getFullYear();
      const month = Number(req.query.month) || now.getMonth() + 1;

      const report = await getApiCostReport(year, month);
      res.json({ status: true, data: report });
    } catch (error) {
      next(error);
    }
  };
}
