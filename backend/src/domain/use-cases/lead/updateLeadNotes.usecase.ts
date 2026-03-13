import { LeadRepository } from '../../../repositories/lead.repository';
import { NotFound } from '../../../errors';

export const updateLeadNotes = async (id: string, notes: string) => {
  const lead = await LeadRepository.findById(id);
  if (!lead) throw new NotFound('Lead não encontrado');

  return LeadRepository.updateNotes(id, notes);
};
