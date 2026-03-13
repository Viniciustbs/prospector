import { Request, Response, NextFunction } from 'express';
import { getLeads } from '../domain/use-cases/lead/getLeads.usecase';
import { getLeadById } from '../domain/use-cases/lead/getLeadById.usecase';
import { updateLeadStatus } from '../domain/use-cases/lead/updateLeadStatus.usecase';
import { updateLeadNotes } from '../domain/use-cases/lead/updateLeadNotes.usecase';

export class LeadController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { classification, status, segment, city } = req.query;
      const leads = await getLeads({
        classification: classification as any,
        status: status as any,
        segment: segment as string,
        city: city as string,
      });
      res.json({ status: true, data: leads });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lead = await getLeadById(req.params.id);
      res.json({ status: true, data: lead });
    } catch (error) {
      next(error);
    }
  };

  changeStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lead = await updateLeadStatus(req.params.id, req.body.status);
      res.json({ status: true, data: lead });
    } catch (error) {
      next(error);
    }
  };

  changeNotes = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lead = await updateLeadNotes(req.params.id, req.body.notes);
      res.json({ status: true, data: lead });
    } catch (error) {
      next(error);
    }
  };
}
