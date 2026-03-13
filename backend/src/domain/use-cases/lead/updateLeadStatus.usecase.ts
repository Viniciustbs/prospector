import { LeadRepository } from '../../../repositories/lead.repository';
import { LeadStatus, assertTransition } from '../../entities/leadStatus';
import { NotFound } from '../../../errors';

export const updateLeadStatus = async (id: string, newStatus: LeadStatus) => {
  const lead = await LeadRepository.findById(id);
  if (!lead) throw new NotFound('Lead não encontrado');

  assertTransition(lead.status as LeadStatus, newStatus);

  return LeadRepository.updateStatus(id, newStatus);
};
