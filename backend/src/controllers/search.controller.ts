import { Request, Response, NextFunction } from 'express';
import { prospectBySegment } from '../domain/use-cases/search/prospectBySegment.usecase';

export class SearchController {
  handleProspect = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { segment, city } = req.body;
      const result = await prospectBySegment({ segment, city });
      res.json({ status: true, data: result });
    } catch (error) {
      next(error);
    }
  };
}
