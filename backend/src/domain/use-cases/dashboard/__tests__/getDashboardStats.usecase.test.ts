import { getDashboardStats } from '../getDashboardStats.usecase';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { SearchHistoryRepository } from '../../../../repositories/searchHistory.repository';

jest.mock('../../../../repositories/lead.repository');
jest.mock('../../../../repositories/searchHistory.repository');

describe('getDashboardStats', () => {
  const mockRecentSearches = [
    {
      id: '1',
      segment: 'restaurante',
      city: 'SP',
      totalFound: 10,
      leadsGenerated: 5,
      createdAt: new Date(),
    },
  ];

  beforeEach(() => {
    (LeadRepository.count as jest.Mock).mockResolvedValue(42);
    (LeadRepository.countByClassification as jest.Mock).mockResolvedValue({
      no_site: 10,
      weak_seo: 20,
      slow_site: 5,
      spa_no_ssr: 7,
    });
    (LeadRepository.countByStatus as jest.Mock).mockResolvedValue({
      new: 30,
      contacted: 8,
      converted: 4,
    });
    (SearchHistoryRepository.findRecent as jest.Mock).mockResolvedValue(mockRecentSearches);
  });

  it('should aggregate stats from all sources', async () => {
    const result = await getDashboardStats();

    expect(result).toEqual({
      totalLeads: 42,
      byClassification: { no_site: 10, weak_seo: 20, slow_site: 5, spa_no_ssr: 7 },
      byStatus: { new: 30, contacted: 8, converted: 4 },
      recentSearches: mockRecentSearches,
    });
  });

  it('should call all repository methods', async () => {
    await getDashboardStats();

    expect(LeadRepository.count).toHaveBeenCalled();
    expect(LeadRepository.countByClassification).toHaveBeenCalled();
    expect(LeadRepository.countByStatus).toHaveBeenCalled();
    expect(SearchHistoryRepository.findRecent).toHaveBeenCalledWith(10);
  });

  it('should propagate errors from any repository', async () => {
    (LeadRepository.count as jest.Mock).mockRejectedValue(new Error('DB error'));

    await expect(getDashboardStats()).rejects.toThrow('DB error');
  });
});
