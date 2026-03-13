import { LeadRepository } from '../../../repositories/lead.repository';
import { NotFound } from '../../../errors';

export const getLeadById = async (id: string) => {
  const lead = await LeadRepository.findById(id);
  if (!lead) throw new NotFound('Lead não encontrado');
  return lead;
};
