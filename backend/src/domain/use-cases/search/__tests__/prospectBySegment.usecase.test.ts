import { prospectBySegment } from '../prospectBySegment.usecase';
import { GooglePlacesService } from '../../../../services/googlePlaces.service';
import { SiteAnalyzerService } from '../../../../services/siteAnalyzer.service';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { SearchHistoryRepository } from '../../../../repositories/searchHistory.repository';
import { ApiUsageLogRepository } from '../../../../repositories/apiUsageLog.repository';
import { Classification } from '../../../entities/classification';
import { IncorrectRequest } from '../../../../errors';

jest.mock('../../../../services/googlePlaces.service');
jest.mock('../../../../services/siteAnalyzer.service');
jest.mock('../../../../repositories/lead.repository');
jest.mock('../../../../repositories/searchHistory.repository');
jest.mock('../../../../repositories/apiUsageLog.repository');
jest.mock('../../../../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

describe('prospectBySegment', () => {
  const mockPlaces = [
    {
      placeId: 'p1',
      name: 'Place 1',
      address: 'Addr 1',
      phone: '111',
      website: 'http://place1.com',
    },
    { placeId: 'p2', name: 'Place 2', address: 'Addr 2', phone: '222', website: undefined },
    {
      placeId: 'p3',
      name: 'Place 3',
      address: 'Addr 3',
      phone: '333',
      website: 'http://place3.com',
    },
  ];

  const mockAnalysisAdequate = {
    url: 'http://place1.com',
    responseTimeMs: 300,
    hasTitle: true,
    hasMetaDescription: true,
    hasHeadings: true,
    isSpaNoSsr: false,
    titleContent: 'Place 1',
    metaDescriptionContent: 'Description',
    classification: Classification.ADEQUATE,
  };

  const mockAnalysisWeakSeo = {
    url: 'http://place3.com',
    responseTimeMs: 500,
    hasTitle: false,
    hasMetaDescription: false,
    hasHeadings: false,
    isSpaNoSsr: false,
    titleContent: null,
    metaDescriptionContent: null,
    classification: Classification.WEAK_SEO,
  };

  beforeEach(() => {
    (GooglePlacesService.searchPlaces as jest.Mock).mockResolvedValue({
      places: mockPlaces,
      apiCalls: { textSearch: 1, placeDetails: 3 },
    });
    (SiteAnalyzerService.analyze as jest.Mock)
      .mockResolvedValueOnce(mockAnalysisAdequate)
      .mockResolvedValueOnce(mockAnalysisWeakSeo);
    (LeadRepository.findByPlaceId as jest.Mock).mockResolvedValue(null);
    (LeadRepository.create as jest.Mock).mockResolvedValue({});
    (SearchHistoryRepository.create as jest.Mock).mockResolvedValue({ id: 'sh-1' });
    (ApiUsageLogRepository.create as jest.Mock).mockResolvedValue({});
  });

  describe('input validation', () => {
    it('should throw IncorrectRequest when segment is empty', async () => {
      await expect(prospectBySegment({ segment: '', city: 'São Paulo' })).rejects.toThrow(
        IncorrectRequest,
      );
      await expect(prospectBySegment({ segment: '', city: 'São Paulo' })).rejects.toThrow(
        'Segmento é obrigatório',
      );
    });

    it('should throw IncorrectRequest when city is empty', async () => {
      await expect(prospectBySegment({ segment: 'restaurante', city: '' })).rejects.toThrow(
        IncorrectRequest,
      );
      await expect(prospectBySegment({ segment: 'restaurante', city: '' })).rejects.toThrow(
        'Cidade é obrigatória',
      );
    });

    it('should throw IncorrectRequest when segment is only whitespace', async () => {
      await expect(prospectBySegment({ segment: '   ', city: 'São Paulo' })).rejects.toThrow(
        'Segmento é obrigatório',
      );
    });

    it('should throw IncorrectRequest when city is only whitespace', async () => {
      await expect(prospectBySegment({ segment: 'restaurante', city: '   ' })).rejects.toThrow(
        'Cidade é obrigatória',
      );
    });
  });

  describe('prospect flow', () => {
    it('should search places via GooglePlacesService', async () => {
      await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      expect(GooglePlacesService.searchPlaces).toHaveBeenCalledWith('restaurante', 'São Paulo');
    });

    it('should classify places without website as NO_SITE', async () => {
      const result = await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      const noSiteLead = result.leads.find((l: any) => l.name === 'Place 2');
      expect(noSiteLead?.classification).toBe(Classification.NO_SITE);
    });

    it('should analyze websites with SiteAnalyzerService', async () => {
      await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      expect(SiteAnalyzerService.analyze).toHaveBeenCalledWith('http://place1.com');
      expect(SiteAnalyzerService.analyze).toHaveBeenCalledWith('http://place3.com');
      expect(SiteAnalyzerService.analyze).toHaveBeenCalledTimes(2);
    });

    it('should filter out ADEQUATE leads', async () => {
      const result = await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      const adequate = result.leads.find((l: any) => l.classification === Classification.ADEQUATE);
      expect(adequate).toBeUndefined();
    });

    it('should return totalFound and leadsGenerated', async () => {
      const result = await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      expect(result.totalFound).toBe(3);
      expect(result.leadsGenerated).toBe(2);
    });
  });

  describe('persistence', () => {
    it('should not create lead if placeId already exists', async () => {
      (LeadRepository.findByPlaceId as jest.Mock).mockResolvedValue({ id: 'existing' });

      const result = await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });

      expect(LeadRepository.create).not.toHaveBeenCalled();
      expect(result.leadsGenerated).toBe(0);
    });

    it('should create search history entry', async () => {
      await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      expect(SearchHistoryRepository.create).toHaveBeenCalledWith(
        'restaurante',
        'São Paulo',
        3,
        expect.any(Number),
      );
    });

    it('should log API usage with correct call counts', async () => {
      await prospectBySegment({ segment: 'restaurante', city: 'São Paulo' });
      expect(ApiUsageLogRepository.create).toHaveBeenCalledWith({
        searchHistoryId: 'sh-1',
        textSearchCalls: 1,
        placeDetailsCalls: 3,
        siteAnalysisCalls: 2,
      });
    });
  });
});
