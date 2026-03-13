import { LeadRepository } from '../../../repositories/lead.repository';
import { SearchHistoryRepository } from '../../../repositories/searchHistory.repository';
import { DashboardStats } from '../../interfaces/dtos';

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const [totalLeads, byClassification, byStatus, recentSearches] = await Promise.all([
    LeadRepository.count(),
    LeadRepository.countByClassification(),
    LeadRepository.countByStatus(),
    SearchHistoryRepository.findRecent(10),
  ]);

  return { totalLeads, byClassification, byStatus, recentSearches };
};
