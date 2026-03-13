import { LeadRepository } from '../../../repositories/lead.repository';
import { LeadFiltersDto } from '../../interfaces/dtos';

export const getLeads = async (filters: LeadFiltersDto) => {
  return LeadRepository.findAll(filters);
};
